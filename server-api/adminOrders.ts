import express, { type Response } from 'express'
import { getFirestore, Timestamp, type DocumentSnapshot } from 'firebase-admin/firestore'
import { getAdminApp } from '#api-admin'
import type { AuthLocals } from '#api-auth'
import { isQuantity, stockCollection } from './stock.ts'
import {
  transitions,
  type OrderStatus,
  type AdminOrder,
  type OrderDocument,
  type StatusEvent,
} from '../types/order.ts'

type Order = OrderDocument<Timestamp>
interface Update {
  event: StatusEvent<Timestamp>
  returns: Map<string, number>
}
interface Store {
  list(): Promise<AdminOrder[]>
  detail(uid: string, id: string): Promise<AdminOrder | undefined>
  change(uid: string, id: string, plan: (order: Order) => Update): Promise<boolean>
}

class Conflict extends Error {}

function planChange(
  order: Order,
  expected: OrderStatus,
  status: OrderStatus,
  adminUid: string,
): Update {
  if (order.status !== expected || !transitions[expected].includes(status)) throw new Conflict()
  const returns = new Map<string, number>()
  if (status === 'cancelled' && order.stockDeducted === true && !order.stockReturned) {
    if (!order.items.length) throw new Conflict()
    for (const { productId, quantity } of order.items) {
      if (
        !/^[a-zA-Z0-9_-]{1,128}$/.test(productId) ||
        !isQuantity(quantity) ||
        !quantity ||
        returns.has(productId)
      )
        throw new Conflict()
      returns.set(productId, quantity)
    }
  }
  return { event: { from: expected, to: status, adminUid, at: Timestamp.now() }, returns }
}

function summary(
  doc: DocumentSnapshot,
  customerUid: string,
  profile?: DocumentSnapshot,
): AdminOrder {
  const order = doc.data() as Order
  const name: unknown = profile?.get('displayName')
  return {
    customerUid,
    customerName: typeof name === 'string' ? name : undefined,
    orderId: doc.id,
    items: order.items,
    createdAt: order.createdAt.toDate().toISOString(),
    totalAmountKurus: order.totalAmountKurus,
    currency: order.currency,
    paymentMode: order.paymentMode,
    status: order.status,
    ...(order.shippingMethod && { shippingMethod: order.shippingMethod }),
    stockDeducted: order.stockDeducted,
    stockReturned: order.stockReturned,
  }
}

const firestore: Store = {
  async list() {
    const db = getFirestore(getAdminApp())
    const snapshot = await db.collectionGroup('orders').get()
    const docs = snapshot.docs.filter((doc) => /^users\/[^/]+\/orders\/[^/]+$/.test(doc.ref.path))
    const owners = new Map(docs.map((doc) => [doc.ref.parent.parent!.id, doc.ref.parent.parent!]))
    const profiles = new Map<string, DocumentSnapshot>()
    const refs = [...owners.values()]
    for (let i = 0; i < refs.length; i += 100) {
      for (const doc of await db.getAll(...refs.slice(i, i + 100))) profiles.set(doc.id, doc)
    }
    return docs
      .map((doc) => {
        const uid = doc.ref.parent.parent!.id
        return summary(doc, uid, profiles.get(uid))
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async detail(uid, id) {
    const user = getFirestore(getAdminApp()).collection('users').doc(uid)
    const ref = user.collection('orders').doc(id)
    const doc = await ref.get()
    if (!doc.exists) return
    const order = doc.data() as Order
    const history = await ref.collection('statusHistory').orderBy('at').get()
    return {
      ...summary(doc, uid, await user.get()),
      deliveryAddress: order.deliveryAddress,
      billingAddress: order.billingAddress,
      history: history.docs.map((row) => {
        const event = row.data() as StatusEvent<Timestamp>
        return { ...event, at: event.at.toDate().toISOString() }
      }),
    }
  },
  async change(uid, id, plan) {
    const db = getFirestore(getAdminApp())
    const ref = db.collection('users').doc(uid).collection('orders').doc(id)
    return db.runTransaction(async (tx) => {
      const doc = await tx.get(ref)
      if (!doc.exists) return false
      const { event, returns } = plan(doc.data() as Order)
      if (returns.size) {
        const stock = await tx.getAll(
          ...[...returns.keys()].map((key) => db.collection(stockCollection).doc(key)),
        )
        for (const item of stock) {
          const current: unknown = item.get('quantity')
          const count = returns.get(item.id)!
          if (!isQuantity(current) || !isQuantity(current + count)) throw new Conflict()
          tx.update(item.ref, { quantity: current + count })
        }
      }
      tx.update(ref, { status: event.to, ...(returns.size ? { stockReturned: true } : {}) })
      tx.create(ref.collection('statusHistory').doc(), event)
      return true
    })
  },
}

function status(value: unknown): value is OrderStatus {
  return typeof value === 'string' && Object.hasOwn(transitions, value)
}

function missing(res: Response) {
  res.status(404).json({ error: { code: 'ORDER_NOT_FOUND', message: 'Sipariş bulunamadı.' } })
}

// Mounted under the authenticated /api/admin prefix. No client-supplied audit fields.
export function adminOrderRouter(store: Store = firestore) {
  const router = express.Router()
  for (const key of ['uid', 'id']) {
    router.param(key, (_req, res, next, value: string) => {
      if (!value || value.length > 128 || value.includes('/') || value === '.' || value === '..')
        return missing(res)
      next()
    })
  }
  router.get('/', async (_req, res) => {
    res.json({ data: await store.list() })
  })
  router.get('/:uid/:id', async (req, res) => {
    const data = await store.detail(req.params.uid, req.params.id)
    if (!data) return missing(res)
    res.json({ data })
  })
  router.patch(
    '/:uid/:id',
    express.json({ limit: '2kb', inflate: false }),
    async (req, res: Response<unknown, AuthLocals>) => {
      const body: unknown = req.body
      if (
        !body ||
        typeof body !== 'object' ||
        !('expected' in body) ||
        !('status' in body) ||
        Object.keys(body).length !== 2 ||
        !status(body.expected) ||
        !status(body.status)
      ) {
        res
          .status(400)
          .json({ error: { code: 'INVALID_STATUS', message: 'Geçersiz durum isteği.' } })
        return
      }
      const { expected, status: target } = body
      const found = await store.change(req.params.uid, req.params.id, (order) =>
        planChange(order, expected, target, res.locals.uid),
      )
      if (!found) return missing(res)
      res.json({ data: { status: target } })
    },
  )
  router.use((err: unknown, _req: express.Request, res: Response, _next: express.NextFunction) => {
    void _next // Express recognizes an error handler by its four parameters.
    if (err instanceof Conflict) {
      res
        .status(409)
        .json({
          error: { code: 'ORDER_CONFLICT', message: 'Sipariş durumu veya stok kaydı uygun değil.' },
        })
    } else if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      err.type === 'entity.parse.failed'
    ) {
      res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Geçersiz istek.' } })
    } else {
      res
        .status(503)
        .json({ error: { code: 'ORDERS_UNAVAILABLE', message: 'İşlem doğrulanamadı.' } })
    }
  })
  return router
}
