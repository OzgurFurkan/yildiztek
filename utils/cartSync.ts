import type { Firestore } from 'firebase/firestore'
import { sampleProducts } from '../data/products'
import { normalizeCartQuantity, type CartItem } from '../types/cart'

const catalog = new Set(sampleProducts.map(({ id }) => id))
// The old shared v1 cart has no reliable owner. Never import it into an account.
export const guestCartKey = 'yildiztek:cart:guest:v2'

export function parseGuestCart(raw: string | null): CartItem[] {
  if (!raw) return []
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows)) return []
  const items = new Map<string, CartItem>()
  for (const row of rows as unknown[]) {
    if (!row || typeof row !== 'object' || !('productId' in row) || !('quantity' in row)) continue
    const { productId } = row
    if (typeof productId !== 'string' || !catalog.has(productId) || items.has(productId)) continue
    const quantity = normalizeCartQuantity(row.quantity)
    if (quantity) items.set(productId, { productId, quantity })
  }
  return [...items.values()]
}

export function saveGuestCart(items: CartItem[]) {
  if (items.length) localStorage.setItem(guestCartKey, JSON.stringify(items))
  else localStorage.removeItem(guestCartKey)
}

export type CartChange =
  | { kind: 'add'; productId: string; quantity?: number }
  | { kind: 'decrease' | 'remove'; productId: string }
  | { kind: 'set'; productId: string; quantity: number }
  | { kind: 'clear'; ids: string[] }
  | { kind: 'merge'; items: CartItem[] }

export function nextQuantity(change: CartChange, id: string, current: number) {
  switch (change.kind) {
    case 'add':
      return normalizeCartQuantity(current + (change.quantity ?? 1))
    case 'decrease':
      return normalizeCartQuantity(current - 1)
    case 'set':
      return current ? normalizeCartQuantity(change.quantity) : null
    case 'merge':
      return normalizeCartQuantity(
        Math.max(current, change.items.find((item) => item.productId === id)?.quantity ?? 0),
      )
    case 'clear':
    case 'remove':
      return null
  }
}

export async function openAccountCart(
  db: Firestore,
  uid: string,
  active: () => boolean,
  receive: (items: CartItem[]) => void,
  failed: () => void,
) {
  const { collection, doc, onSnapshot, runTransaction } = await import('firebase/firestore')
  if (!active()) return
  const cart = collection(db, 'users', uid, 'cart')
  const stop = onSnapshot(
    cart,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!active() || snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache) return
      const items: CartItem[] = []
      for (const row of snapshot.docs) {
        const quantity = normalizeCartQuantity(row.get('quantity'))
        if (quantity && catalog.has(row.id)) items.push({ productId: row.id, quantity })
      }
      receive(items)
    },
    failed,
  )

  async function write(change: CartChange) {
    const ids =
      change.kind === 'clear'
        ? change.ids
        : change.kind === 'merge'
          ? change.items.map((item) => item.productId)
          : [change.productId]
    await runTransaction(db, async (transaction) => {
      if (!active()) throw new Error('Cart session changed')
      // All reads precede writes, including on a transaction retry.
      const docs = await Promise.all(ids.map((id) => transaction.get(doc(cart, id))))
      if (!active()) throw new Error('Cart session changed')
      for (const row of docs) {
        const current = normalizeCartQuantity(row.get('quantity')) ?? 0
        const quantity = nextQuantity(change, row.id, current)
        if (quantity === null) {
          if (row.exists()) transaction.delete(row.ref)
        } else if (quantity !== current) {
          transaction.set(row.ref, { quantity })
        }
      }
    })
  }
  return { stop, write }
}
