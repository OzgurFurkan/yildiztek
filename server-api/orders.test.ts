import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import express from 'express'
import { Timestamp } from 'firebase-admin/firestore'
import type { OrderDocument } from '../types/order.ts'
import { createAuthMiddleware } from '#api-auth'
import { orderRouter, type RunCheckout } from '#api-orders'
import products from './data/products.json' with { type: 'json' }

const first = products[0]!
const selection = { deliveryAddressId: 'a'.repeat(20), billingAddressId: 'b'.repeat(20) }
const sample = {
  title: 'Ev',
  fullName: 'Kurgu Örnek',
  city: 'Hayalkent',
  district: 'Deneme',
  neighborhood: 'Masal',
  streetAddress: 'Örnek Sokak 0',
  phone: '0000000000',
}
const second = products[1]!
const lines = [
  { productId: first.id, quantity: 2 },
  { productId: second.id, quantity: 1 },
]

function inventory() {
  return { stock: new Map<string, unknown>([[first.id, 100], [second.id, 100]]), tail: Promise.resolve() }
}

async function fixture(t: TestContext, shared = inventory()) {
  const orders = new Map<string, OrderDocument<Timestamp>>()
  const state = {
    addresses: new Map([
      [selection.deliveryAddressId, { ...sample }],
      [selection.billingAddressId, { ...sample, title: 'Ofis' }],
    ]),
    stock: shared.stock,
    cart: [...lines],
    failCommit: false,
    changeBeforeRetry: false,
    attempts: 0,
    writes: 0,
  }
  // Serialize commits and stage all changes. This fixture never opens a Firebase connection.
  const run: RunCheckout = async (uid, key, work) => {
    assert.equal(uid, 'verified')
    const wait = shared.tail
    let unlock = () => {}
    shared.tail = new Promise<void>((resolve) => {
      unlock = resolve
    })
    await wait
    try {
      for (;;) {
        state.attempts++
        let created: OrderDocument<Timestamp> | undefined
        const changes = new Map<string, number>()
        const deleted = new Set<string>()
        const result = await work({
          async readAddress(id) {
            return state.addresses.get(id)
          },
          async readOrder() {
            return orders.get(key)
          },
          async readStock() { return new Map(shared.stock) },
          setStock(id, quantity) { changes.set(id, quantity) },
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
          for (const [id, value] of changes) shared.stock.set(id, value)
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
  const auth = createAuthMiddleware(async (token) => token.startsWith('other.') ? 'other' : 'verified')
  app.use('/api/orders', orderRouter(auth, run, async (uid, id) => {
    if (uid !== 'verified') return []
    return Array.from(orders, ([key, order]) => ({ id: key, order }))
      .filter((entry) => !id || entry.id === id)
      .sort((a, b) => b.order.createdAt.toMillis() - a.order.createdAt.toMillis())
  }))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
  })
  if (!server.listening) await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  const url = `http://127.0.0.1:${address.port}/api/orders?uid=ignored`
  const key = randomUUID()
  const post = (
    body: unknown = { items: lines, ...selection },
    id: string = key,
    authorized = true,
  ) => {
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (id) headers.set('Idempotency-Key', id)
    if (authorized)
      headers.set(
        'Authorization',
        'Bearer ' + Array.from({ length: 3 }, () => randomUUID()).join('.'),
      )
    return fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  }
  function request(path = '', user = 'verified', method = 'GET') {
    const headers = new Headers()
    if (user) headers.set('Authorization', 'Bearer ' + [user, randomUUID(), randomUUID()].join('.'))
    return fetch(url.split('?')[0] + path, { headers, method })
  }
  return { state, orders, key, post, request }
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
  const replay = await post({ items: [...lines].reverse(), ...selection })
  assert.equal(replay.status, 200)
  assert.deepEqual(await replay.json(), await responses[0]!.json())
  assert.equal((await post({ items: state.cart, ...selection })).status, 409)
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
  assert.equal((await post({ items: state.cart, ...selection })).status, 422)
  for (const quantity of [0, -1, 1.5, 100]) {
    state.cart = [{ productId: first.id, quantity }]
    assert.equal((await post()).status, 422)
  }
  assert.equal(state.writes, 0)
  state.cart = [{ productId: first.id, quantity: 99 }]
  assert.equal((await post({ items: state.cart, ...selection })).status, 201)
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

test('eksik, yabancı ve bozuk adreslerde sepet korunur', async (t) => {
  const { post, state } = await fixture(t)
  assert.equal((await post({ items: lines })).status, 400)
  for (const field of Object.keys(selection)) {
    assert.equal((await post({ items: lines, ...selection, [field]: '../bad' })).status, 400)
    assert.equal((await post({ items: lines, ...selection, [field]: 'z'.repeat(20) })).status, 422)
  }
  state.addresses.get(selection.billingAddressId)!.title = ' '
  assert.equal((await post()).status, 422)
  assert.equal(state.writes, 0)
  assert.deepEqual(state.cart, lines)
})

test('adres kopyaları korunur ve anahtar iki adresi de bağlar', async (t) => {
  const { post, state, orders, key } = await fixture(t)
  assert.equal((await post()).status, 201)
  state.addresses.get(selection.deliveryAddressId)!.title = 'Yeni'
  state.addresses.clear()
  const order = orders.get(key)!
  assert.deepEqual(order.deliveryAddress, { ...sample, addressId: selection.deliveryAddressId })
  assert.equal(order.billingAddress?.title, 'Ofis')
  assert.equal((await post()).status, 200)
  for (const field of Object.keys(selection)) {
    assert.equal((await post({ items: lines, ...selection, [field]: 'z'.repeat(20) })).status, 409)
  }
  assert.equal((await post({ items: lines })).status, 409)
  assert.equal(state.writes, 1)
})

test('tek adres iki amaçla kullanılabilir ve eski adres içermeyen kayıt tekrar okunabilir', async (t) => {
  const { post, state, orders, key } = await fixture(t)
  assert.equal(
    (await post({ items: lines, ...selection, billingAddressId: selection.deliveryAddressId }))
      .status,
    201,
  )
  const order = orders.get(key)!
  assert.deepEqual(order.deliveryAddress, order.billingAddress)
  const { deliveryAddress: _delivery, billingAddress: _billing, ...legacy } = order
  void [_delivery, _billing] // Omitted from the legacy order.
  orders.set(key, legacy)
  assert.equal((await post({ items: lines })).status, 200)
  assert.equal((await post()).status, 409)
  assert.equal(state.writes, 1)
})

test('sipariş listesi ve detay yalnızca oturum sahibine açıktır', async (t) => {
  const { request, post, key, orders } = await fixture(t)
  assert.equal((await request('', '')).status, 401)
  assert.equal((await request('/' + key, '')).status, 401)
  assert.deepEqual(await (await request()).json(), { data: [] })
  assert.equal((await post()).status, 201)
  assert.deepEqual(await (await request('?uid=verified', 'other')).json(), { data: [] })
  assert.equal((await request('/' + key + '?uid=verified', 'other')).status, 404)
  assert.equal((await request('/invalid')).status, 404)
  assert.equal((await request('/' + key, 'verified', 'PATCH')).status, 404)
  const { data } = await (await request()).json()
  assert.equal(data[0].orderId, key)
  assert.equal(data[0].deliveryAddress, undefined)
  assert.equal(data[0].billingAddress, undefined)
  const detail = await (await request('/' + key)).json()
  assert.equal(detail.data.deliveryAddress.title, 'Ev')
  assert.equal(detail.data.billingAddress.title, 'Ofis')
  assert.equal(detail.data.status, 'confirmed')
  const previous = orders.get(key)!
  const legacy = randomUUID()
  orders.set(legacy, {
    ...previous, createdAt: Timestamp.fromMillis(previous.createdAt.toMillis() + 1000),
    deliveryAddress: undefined, billingAddress: undefined, status: 'cancelled',
  })
  assert.equal((await (await request()).json()).data[0].orderId, legacy)
  const old = await (await request('/' + legacy)).json()
  assert.equal(old.data.status, 'cancelled')
  assert.equal(old.data.deliveryAddress, undefined)
})

test('eksik veya yetersiz stok tüm siparişi durdurur', async (t) => {
  const { state, post, orders } = await fixture(t)
  for (const invalid of [undefined, 0, -1, 0.5, '100']) {
    state.stock.set(second.id, invalid)
    const response = await post()
    assert.equal(response.status, 409)
    assert.equal((await response.json()).error.code, 'INSUFFICIENT_STOCK')
    assert.equal(state.stock.get(first.id), 100)
    assert.deepEqual(state.cart, lines)
    assert.equal(orders.size, 0)
  }
})

test('stok yalnızca başarılı commit sırasında ve aynı anahtarla bir kez azalır', async (t) => {
  const { state, post, orders, key } = await fixture(t)
  state.failCommit = true
  assert.equal((await post()).status, 503)
  assert.equal(state.stock.get(first.id), 100)
  state.failCommit = false
  assert.deepEqual((await Promise.all([post(), post()])).map(r => r.status).sort(), [200, 201])
  assert.equal(state.stock.get(first.id), 98)
  assert.equal(state.stock.get(second.id), 99)
  assert.equal(orders.get(key)?.stockDeducted, true)
})

test('iki ayrı sepet son stok için yarıştığında tek sipariş oluşur', async (t) => {
  const shared = inventory()
  shared.stock.set(first.id, 2)
  const a = await fixture(t, shared)
  const b = await fixture(t, shared)
  const results = await Promise.all([a.post(), b.post()])
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409])
  assert.equal(shared.stock.get(first.id), 0)
  assert.equal(shared.stock.get(second.id), 99)
  assert.equal(a.orders.size + b.orders.size, 1)
  assert.equal(a.state.cart.length + b.state.cart.length, 2)
})

test('kargo seçimi isteğe bağlıdır, saklanır ve tutarı değiştirmez', async (t) => {
  const { post, state, orders, key } = await fixture(t)
  const body = { items: lines, ...selection }
  const invalid = await post({ ...body, shippingMethod: 'drone' })
  assert.equal(invalid.status, 400)
  assert.equal(state.attempts, 0)
  assert.equal((await post({ ...body, shippingMethod: 'express' })).status, 201)
  const order = orders.get(key)!
  assert.equal(order.shippingMethod, 'express')
  assert.equal(
    order.totalAmountKurus,
    Math.round(first.price * 100) * 2 + Math.round(second.price * 100),
  )
  assert.equal((await post({ ...body, shippingMethod: 'express' })).status, 200)
  assert.equal((await post({ ...body, shippingMethod: 'standard' })).status, 409)
  assert.equal((await post(body)).status, 409)
})
