import express, { type Response } from 'express'
import { getFirestore } from 'firebase-admin/firestore'
import { getAdminApp } from '#api-admin'
import products from './data/products.json' with { type: 'json' }
import categories from './data/categories.json' with { type: 'json' }

const ids = new Set(products.map((p) => p.id))
const categoryMap = new Map(categories.map((c) => [c.slug, c]))
export const stockCollection = 'stock'

export function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

interface Inventory {
  read(ids: string[]): Promise<Map<string, number>>
  change(id: string, expected: number | null, quantity: number): Promise<boolean>
}

const firestore: Inventory = {
  async read(keys) {
    const db = getFirestore(getAdminApp())
    const docs = await db.getAll(...keys.map((id) => db.collection(stockCollection).doc(id)))
    const result = new Map<string, number>()
    for (const doc of docs) {
      const quantity: unknown = doc.get('quantity')
      if (isQuantity(quantity)) result.set(doc.id, quantity)
    }
    return result
  },
  async change(id, expected, quantity) {
    const db = getFirestore(getAdminApp())
    const ref = db.collection(stockCollection).doc(id)
    return db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref)
      // An order may have changed the stock since the administrator opened the page.
      if ((snapshot.exists ? snapshot.get('quantity') : null) !== expected) return false
      tx.set(ref, { quantity }, { merge: true })
      return true
    })
  },
}

function unavailable(res: Response) {
  res
    .status(503)
    .json({ error: { code: 'STOCK_UNAVAILABLE', message: 'Stok bilgisine ulaşılamadı.' } })
}

// Mount only after the /api/admin authentication and role checks.
export function stockRouter(store: Inventory = firestore) {
  const router = express.Router()
  router.get('/stock', async (req, res) => {
    const keys = typeof req.query.ids === 'string' ? req.query.ids.split(',') : []
    if (!keys.length || keys.length > 100 || keys.some((key) => !ids.has(key))) {
      res.status(400).json({ error: { code: 'INVALID_IDS', message: 'Ürün seçimi geçersiz.' } })
      return
    }
    res.set('Cache-Control', 'no-store')
    try {
      const values = await store.read([...new Set(keys)])
      const low = [...values].filter(([, quantity]) => quantity > 0 && quantity <= 10)
      res.json({
        ...(low.length ? { lowStock: Object.fromEntries(low) } : {}),
        data: Object.fromEntries(
          keys.map((id) => [id, values.has(id) ? values.get(id)! > 0 : null]),
        ),
      })
    } catch {
      unavailable(res)
    }
  })

  router.get('/admin/stock', async (_req, res) => {
    try {
      const values = await store.read([...ids])
      res.json({
        data: products.map((product) => ({
          ...product,
          categoryName: categoryMap.get(product.categorySlug)?.name,
          categoryIcon: categoryMap.get(product.categorySlug)?.icon,
          quantity: values.get(product.id) ?? null,
        })),
      })
    } catch {
      unavailable(res)
    }
  })

  router.patch(
    '/admin/stock/:id',
    express.json({ limit: '2kb', inflate: false }),
    async (req, res) => {
      const { id } = req.params
      if (!ids.has(id)) {
        res.status(404).json({ error: { code: 'UNKNOWN_PRODUCT', message: 'Ürün bulunamadı.' } })
        return
      }
      const body: unknown = req.body
      if (
        !body ||
        typeof body !== 'object' ||
        !('quantity' in body) ||
        !('expected' in body) ||
        Object.keys(body).length !== 2 ||
        !isQuantity(body.quantity) ||
        !(body.expected === null || isQuantity(body.expected))
      ) {
        res.status(400).json({ error: { code: 'INVALID_STOCK', message: 'Stok geçersiz.' } })
        return
      }
      try {
        if (!(await store.change(id, body.expected, body.quantity))) {
          res
            .status(409)
            .json({ error: { code: 'STOCK_CHANGED', message: 'Stok değişti. Listeyi yenileyin.' } })
          return
        }
        res.json({ data: { id, quantity: body.quantity } })
      } catch {
        unavailable(res)
      }
    },
  )
  router.use((error: unknown, _req: express.Request, res: Response, next: express.NextFunction) => {
    if (
      error &&
      typeof error === 'object' &&
      'type' in error &&
      error.type === 'entity.parse.failed'
    ) {
      res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Geçersiz istek.' } })
      return
    }
    next(error)
  })
  return router
}
