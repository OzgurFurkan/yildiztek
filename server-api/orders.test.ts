import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import express from 'express'
import type { Timestamp } from 'firebase-admin/firestore'
import type { OrderDocument } from '../types/order.ts'
import { createAuthMiddleware } from '#api-auth'
import { orderRouter, type RunCheckout } from '#api-orders'
import products from './data/products.json' with { type: 'json' }

const first = products[0]!
const second = products[1]!
const lines = [
  { productId: first.id, quantity: 2 },
  { productId: second.id, quantity: 1 },
]

async function fixture(t: TestContext) {
  const orders = new Map<string, OrderDocument<Timestamp>>()
  const state = {
    cart: [...lines],
    failCommit: false,
    changeBeforeRetry: false,
    attempts: 0,
    writes: 0,
  }
  // Serialize commits and stage all changes. This fixture never opens a Firebase connection.
  let tail = Promise.resolve()
  const run: RunCheckout = async (uid, key, work) => {
    assert.equal(uid, 'verified')
    const wait = tail
    let unlock = () => {}
    tail = new Promise<void>((resolve) => {
      unlock = resolve
    })
    await wait
    try {
      for (;;) {
        state.attempts++
        let created: OrderDocument<Timestamp> | undefined
        const deleted = new Set<string>()
        const result = await work({
          async readOrder() {
            return orders.get(key)
          },
          async readCart() {
            return state.cart
          },
          create(order) {
            assert(!orders.has(key))
            created = order
          },
          remove(productId) {
            deleted.add(productId)
          },
        })
        if (state.changeBeforeRetry) {
          state.cart = lines.slice(1)
          state.changeBeforeRetry = false
          continue
        }
        if (state.failCommit) throw new Error('private test failure')
        if (created) {
          orders.set(key, created)
          state.writes++
        }
        state.cart = state.cart.filter((row) => !deleted.has(row.productId))
        return result
      }
    } finally {
      unlock()
    }
  }
  const app = express()
  const auth = createAuthMiddleware(async () => 'verified')
  app.use('/api/orders', orderRouter(auth, run))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
  })
  if (!server.listening) await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  const url = `http://127.0.0.1:${address.port}/api/orders?uid=ignored`
  const key = randomUUID()
  const post = (body: unknown = { items: lines }, id: string = key, authorized = true) => {
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (id) headers.set('Idempotency-Key', id)
    if (authorized)
      headers.set(
        'Authorization',
        'Bearer ' + Array.from({ length: 3 }, () => randomUUID()).join('.'),
      )
    return fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  }
  return { state, orders, key, post }
}

test('yetkisiz istek, hatalı anahtar ve istemci fiyatı transaction başlatmaz', async (t) => {
  const { post, state } = await fixture(t)
  assert.equal((await post(undefined, randomUUID(), false)).status, 401)
  for (const key of ['', 'invalid', '../unsafe'])
    assert.equal((await post(undefined, key)).status, 400)
  for (const body of [
    { items: lines, uid: 'other' },
    { items: lines, totalAmountKurus: 1 },
    { items: [{ ...lines[0], unitPriceKurus: 1 }] },
    { items: [lines[0], lines[0]] },
    { items: [{ productId: first.id, quantity: 100 }] },
  ])
    assert.equal((await post(body)).status, 400)
  assert.equal(state.attempts, 0)
})

test('katalog fiyatları, tek atomik sipariş ve sıra bağımsız tekrar', async (t) => {
  const { post, state, orders, key } = await fixture(t)
  const responses = await Promise.all([post(), post()])
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 201])
  assert.equal(state.writes, 1)
  assert.deepEqual(state.cart, [])
  const order = orders.get(key)!
  assert.equal(order.status, 'confirmed')
  assert.equal(order.paymentMode, 'simulation')
  assert.equal(order.currency, 'TRY')
  assert.equal(
    order.totalAmountKurus,
    Math.round(first.price * 100) * 2 + Math.round(second.price * 100),
  )
  assert.deepEqual(order.items[0], {
    productId: first.id,
    productName: first.name,
    quantity: 2,
    unitPriceKurus: Math.round(first.price * 100),
  })
  state.cart = lines.slice(1)
  const replay = await post({ items: [...lines].reverse() })
  assert.equal(replay.status, 200)
  assert.deepEqual(await replay.json(), await responses[0]!.json())
  assert.equal((await post({ items: state.cart })).status, 409)
  assert.deepEqual(state.cart, lines.slice(1))
})

test('boş veya değişmiş sepet ve transaction tekrarı siparişi engeller', async (t) => {
  const { post, state } = await fixture(t)
  state.cart = []
  assert.equal((await post()).status, 409)
  state.cart = [{ productId: first.id, quantity: 3 }, lines[1]!]
  assert.equal((await post()).status, 409)
  state.cart = [...lines]
  state.changeBeforeRetry = true
  assert.equal((await post()).status, 409)
  assert.equal(state.writes, 0)
  assert.deepEqual(state.cart, lines.slice(1))
})

test('bilinmeyen ürün ve geçersiz Firestore adetleri reddedilir, 99 kabul edilir', async (t) => {
  const { post, state } = await fixture(t)
  state.cart = [{ productId: 'unknown-product', quantity: 1 }]
  assert.equal((await post({ items: state.cart })).status, 422)
  for (const quantity of [0, -1, 1.5, 100]) {
    state.cart = [{ productId: first.id, quantity }]
    assert.equal((await post()).status, 422)
  }
  assert.equal(state.writes, 0)
  state.cart = [{ productId: first.id, quantity: 99 }]
  assert.equal((await post({ items: state.cart })).status, 201)
})

test('başarısız commit sepeti korur ve aynı anahtarla yeniden denenebilir', async (t) => {
  const { post, state, orders } = await fixture(t)
  state.failCommit = true
  const failed = await post()
  assert.equal(failed.status, 503)
  assert(!(await failed.text()).includes('private test failure'))
  assert.equal(orders.size, 0)
  assert.deepEqual(state.cart, lines)
  state.failCommit = false
  assert.equal((await post()).status, 201)
  assert.equal(orders.size, 1)
})
