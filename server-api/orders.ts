import express, { type RequestHandler, type Response } from 'express'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { getAdminApp } from '#api-admin'
import type { AuthLocals } from '#api-auth'
import type { OrderDocument, OrderItem } from '../types/order.ts'
import { stockCollection, isQuantity } from './stock.ts'
import { parseAddress } from '../types/address.ts'
import { isShippingMethod, type ShippingMethod } from '../types/order.ts'
import products from './data/products.json' with { type: 'json' }

type Order = OrderDocument<Timestamp>
type Line = Pick<OrderItem, 'productId' | 'quantity'>
type Result = { order: Order; replay: boolean }

interface OrderTransaction {
  readAddress(id: string): Promise<unknown>
  readOrder(): Promise<Order | undefined>
  readStock(ids: string[]): Promise<Map<string, unknown>>
  setStock(id: string, quantity: number): void
  readCart(): Promise<unknown[]>
  create(order: Order): void
  remove(productId: string): void
}

export type RunCheckout = (
  uid: string,
  key: string,
  work: (tx: OrderTransaction) => Promise<Result>,
) => Promise<Result>

const catalog = new Map(products.map((product) => [product.id, product]))
const maxLines = 100
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const firestoreCheckout: RunCheckout = (uid, key, work) => {
  const db = getFirestore(getAdminApp())
  const user = db.collection('users').doc(uid)
  const order = user.collection('orders').doc(key)
  const cart = user.collection('cart')
  return db.runTransaction((tx) =>
    work({
      async readAddress(id) {
        return (await tx.get(user.collection('addresses').doc(id))).data()
      },
      async readOrder() {
        return (await tx.get(order)).data() as Order | undefined
      },
      async readStock(ids) {
        const docs = await tx.getAll(...ids.map(id => db.collection(stockCollection).doc(id)))
        return new Map(docs.map(doc => [doc.id, doc.get('quantity')]))
      },
      setStock(id, quantity) {
        tx.update(db.collection(stockCollection).doc(id), { quantity })
      },
      async readCart() {
        // An extra row detects oversized carts instead of silently checking out a subset.
        const snapshot = await tx.get(cart.limit(maxLines + 1))
        return snapshot.docs.map((row) => ({ productId: row.id, quantity: row.get('quantity') }))
      },
      create(data) {
        tx.create(order, data)
      },
      remove(productId) {
        tx.delete(cart.doc(productId))
      },
    }),
  )
}

class CheckoutError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

function validatedLines(value: unknown, source: 'request' | 'cart'): Line[] {
  const invalid = new CheckoutError(
    source === 'request' ? 400 : 422,
    'INVALID_ITEMS',
    'Ürün kimliği veya adet geçersiz.',
  )
  if (!Array.isArray(value) || value.length > maxLines) throw invalid
  if (!value.length && source === 'request')
    throw new CheckoutError(409, 'EMPTY_CART', 'Sepet boş.')
  const seen = new Set<string>()
  const lines: Line[] = []
  for (const row of value as unknown[]) {
    if (
      !row ||
      typeof row !== 'object' ||
      !('productId' in row) ||
      !('quantity' in row) ||
      Object.keys(row).length !== 2
    )
      throw invalid
    const { productId, quantity } = row
    if (
      typeof productId !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(productId) ||
      seen.has(productId) ||
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    )
      throw invalid
    seen.add(productId)
    lines.push({ productId, quantity: quantity as Line['quantity'] })
  }
  return lines
}

function sameItems(expected: Line[], actual: readonly Line[]): boolean {
  const quantities = new Map(actual.map((item) => [item.productId, item.quantity]))
  return (
    expected.length === actual.length &&
    expected.every((item) => quantities.get(item.productId) === item.quantity)
  )
}

function pricedItem({ productId, quantity }: Line): OrderItem {
  const product = catalog.get(productId)
  if (!product) throw new CheckoutError(422, 'UNKNOWN_PRODUCT', 'Ürün katalogda bulunamadı.')
  const unitPriceKurus = Math.round(product.price * 100)
  if (
    product.currency !== 'TRY' ||
    !Number.isSafeInteger(unitPriceKurus) ||
    unitPriceKurus <= 0 ||
    unitPriceKurus / 100 !== product.price
  ) {
    throw new Error('Invalid catalog price')
  }
  return { productId, quantity, productName: product.name, unitPriceKurus }
}

async function checkout(
  tx: OrderTransaction,
  expected: Line[],
  deliveryId?: string,
  billingId?: string,
  shippingMethod?: ShippingMethod,
): Promise<Result> {
  // On retries the original cart may already be gone or contain new purchases.
  const existing = await tx.readOrder()
  if (existing) {
    if (
      !sameItems(expected, existing.items) ||
      existing.deliveryAddress?.addressId !== deliveryId ||
      existing.billingAddress?.addressId !== billingId ||
      existing.shippingMethod !== shippingMethod
    ) {
      throw new CheckoutError(409, 'KEY_CONFLICT', 'Bu anahtar başka bir siparişte kullanıldı.')
    }
    return { order: existing, replay: true }
  }

  // An items-only request can replay a legacy order but never create one.
  if (!deliveryId || !billingId)
    throw new CheckoutError(400, 'ADDRESS_REQUIRED', 'Teslimat ve fatura adresi gerekli.')
  async function snapshot(addressId: string) {
    const data = parseAddress(await tx.readAddress(addressId))
    if (!data) throw new CheckoutError(422, 'INVALID_ADDRESS', 'Adres seçiminizi yenileyin.')
    return { addressId, ...data }
  }
  const deliveryAddress = await snapshot(deliveryId)
  const billingAddress = deliveryId === billingId ? deliveryAddress : await snapshot(billingId)
  const cart = validatedLines(await tx.readCart(), 'cart')
  const [first, ...rest] = cart
  if (!first) throw new CheckoutError(409, 'EMPTY_CART', 'Sepet boş.')
  if (!sameItems(expected, cart)) {
    throw new CheckoutError(
      409,
      'CART_CHANGED',
      'Sepet değişti. Lütfen sepetinizi yeniden kontrol edin.',
    )
  }
  const items: Order['items'] = [pricedItem(first), ...rest.map(pricedItem)]
  const totalAmountKurus = items.reduce((sum, item) => sum + item.quantity * item.unitPriceKurus, 0)
  if (!Number.isSafeInteger(totalAmountKurus)) throw new Error('Invalid order total')

  const stock = await tx.readStock(items.map(item => item.productId))
  const remaining = items.map(({ productId, quantity }) => {
    const available = stock.get(productId)
    if (!isQuantity(available) || available < quantity) {
      throw new CheckoutError(409, 'INSUFFICIENT_STOCK', 'Sepetteki ürünler için stok yetersiz.')
    }
    return { productId, quantity: available - quantity }
  })

  const order: Order = {
    stockDeducted: true,
    deliveryAddress,
    billingAddress,
    // Firestore rejects undefined values, so the field is only added when chosen.
    ...(shippingMethod && { shippingMethod }),
    items,
    totalAmountKurus,
    currency: 'TRY',
    createdAt: Timestamp.now(),
    status: 'confirmed',
    paymentMode: 'simulation',
  }
  for (const item of remaining) tx.setStock(item.productId, item.quantity)
  tx.create(order)
  for (const item of items) tx.remove(item.productId)
  return { order, replay: false }
}

type ReadOrders = (uid: string, id?: string) => Promise<Array<{ id: string; order: Order }>>

const readOrders: ReadOrders = async (uid, id) => {
  const orders = getFirestore(getAdminApp()).collection('users').doc(uid).collection('orders')
  if (id) {
    const snapshot = await orders.doc(id).get()
    return snapshot.exists ? [{ id, order: snapshot.data() as Order }] : []
  }
  const snapshot = await orders.orderBy('createdAt', 'desc').get()
  return snapshot.docs.map((doc) => ({ id: doc.id, order: doc.data() as Order }))
}

export function orderRouter(
  authenticate: RequestHandler,
  run: RunCheckout = firestoreCheckout,
  read: ReadOrders = readOrders,
) {
  const router = express.Router()
  router.get(['/', '/:id'], authenticate, async (req, res: Response<unknown, AuthLocals>) => {
    const { uid } = res.locals
    if (!uid || uid.includes('/') || uid === '.' || uid === '..') {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Geçersiz oturum.' } })
      return
    }
    const id = req.params.id
    const missing = { error: { code: 'ORDER_NOT_FOUND', message: 'Sipariş bulunamadı.' } }
    if (id !== undefined && (typeof id !== 'string' || !uuid.test(id))) {
      res.status(404).json(missing)
      return
    }
    try {
      const rows = await read(uid, id?.toLowerCase())
      if (id && !rows.length) {
        res.status(404).json(missing)
        return
      }
      const data = rows.map(({ id: orderId, order }) => ({
        orderId,
        createdAt: order.createdAt.toDate().toISOString(),
        items: order.items,
        status: order.status,
        totalAmountKurus: order.totalAmountKurus,
        currency: order.currency,
        paymentMode: order.paymentMode,
        ...(order.shippingMethod && { shippingMethod: order.shippingMethod }),
        ...(id && { deliveryAddress: order.deliveryAddress, billingAddress: order.billingAddress }),
      }))
      res.json({ data: id ? data[0] : data })
    } catch {
      res.status(503).json({
        error: { code: 'ORDERS_UNAVAILABLE', message: 'Sipariş bilgileri alınamadı.' },
      })
    }
  })

  const json = express.json({ limit: '32kb', inflate: false })
  router.post(
    '/',
    authenticate,
    (req, res, next) => {
      json(req, res, (error?: unknown) => {
        if (!error) return next()
        res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Geçersiz JSON isteği.' } })
      })
    },
    async (req, res: Response<unknown, AuthLocals>) => {
      const { uid } = res.locals
      const key = req.get('Idempotency-Key')
      if (!uid || uid.includes('/') || uid === '.' || uid === '..') {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Geçersiz oturum.' } })
        return
      }
      try {
        if (!key || !uuid.test(key)) {
          throw new CheckoutError(400, 'INVALID_KEY', 'Idempotency-Key için UUID v4 gerekli.')
        }
        const body: unknown = req.body
        if (
          !body ||
          typeof body !== 'object' ||
          !('items' in body) ||
          Object.keys(body).some(
            (field) =>
              !['items', 'deliveryAddressId', 'billingAddressId', 'shippingMethod'].includes(field),
          )
        ) {
          throw new CheckoutError(400, 'INVALID_BODY', 'Geçersiz sipariş alanları.')
        }
        const expected = validatedLines(body.items, 'request')
        const delivery = 'deliveryAddressId' in body ? body.deliveryAddressId : undefined
        const billing = 'billingAddressId' in body ? body.billingAddressId : undefined
        const validId = (id: unknown): id is string =>
          typeof id === 'string' && /^[a-zA-Z0-9]{20}$/.test(id)
        const shipping = 'shippingMethod' in body ? body.shippingMethod : undefined
        if (shipping !== undefined && !isShippingMethod(shipping)) {
          throw new CheckoutError(400, 'INVALID_SHIPPING', 'Geçersiz kargo seçimi.')
        }
        const addressed = 'deliveryAddressId' in body || 'billingAddressId' in body
        if (addressed && (!validId(delivery) || !validId(billing))) {
          throw new CheckoutError(400, 'INVALID_ADDRESS', 'Geçersiz adres seçimi.')
        }
        const orderId = key.toLowerCase()
        const { order, replay } = await run(uid, orderId, (tx) =>
          checkout(
            tx,
            expected,
            validId(delivery) ? delivery : undefined,
            validId(billing) ? billing : undefined,
            shipping,
          ),
        )
        // The confirmation response does not need private address snapshots.
        const { deliveryAddress: _delivery, billingAddress: _billing, ...summary } = order
        void [_delivery, _billing] // Omitted from the response.
        res.status(replay ? 200 : 201).json({
          data: { ...summary, orderId, createdAt: order.createdAt.toDate().toISOString() },
        })
      } catch (cause) {
        if (cause instanceof CheckoutError) {
          res.status(cause.status).json({ error: { code: cause.code, message: cause.message } })
          return
        }
        res.status(503).json({
          error: {
            code: 'CHECKOUT_UNAVAILABLE',
            message: 'Sipariş sonucu doğrulanamadı. Aynı anahtarla tekrar deneyin.',
          },
        })
      }
    },
  )
  return router
}
