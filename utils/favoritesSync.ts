import type { Firestore } from 'firebase/firestore'
import { sampleProducts } from '../data/products'
import type { FavoriteChange } from '../types/favorite'

const catalog = new Set(sampleProducts.map(({ id }) => id))
export const guestFavoritesKey = 'yildiztek:favorites:guest:v1'

/** Guest favorites are a list of product ids, oldest first. */
export function parseGuestFavorites(raw: string | null): string[] {
  if (!raw) return []
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows)) return []
  const ids = (rows as unknown[]).filter(
    (id): id is string => typeof id === 'string' && catalog.has(id),
  )
  return [...new Set(ids)]
}

export function saveGuestFavorites(ids: string[]) {
  if (ids.length) localStorage.setItem(guestFavoritesKey, JSON.stringify(ids))
  else localStorage.removeItem(guestFavoritesKey)
}

export async function openAccountFavorites(
  db: Firestore,
  uid: string,
  active: () => boolean,
  receive: (ids: string[]) => void,
  failed: () => void,
) {
  const { collection, doc, onSnapshot, runTransaction, serverTimestamp, Timestamp } =
    await import('firebase/firestore')
  if (!active()) return
  const favorites = collection(db, 'users', uid, 'favorites')
  const stop = onSnapshot(
    favorites,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!active() || snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache) return
      const rows = snapshot.docs.flatMap((row) => {
        const createdAt: unknown = row.get('createdAt')
        if (!catalog.has(row.id)) return []
        return [{ id: row.id, time: createdAt instanceof Timestamp ? createdAt.toMillis() : 0 }]
      })
      receive(rows.sort((a, b) => a.time - b.time).map(({ id }) => id))
    },
    failed,
  )

  // A transaction fails while offline instead of leaving the button waiting.
  async function write(change: FavoriteChange) {
    const ids = change.kind === 'merge' ? change.ids : [change.productId]
    await runTransaction(db, async (transaction) => {
      if (!active()) throw new Error('Favorites session changed')
      // All reads precede writes, including on a transaction retry.
      const docs = await Promise.all(ids.map((id) => transaction.get(doc(favorites, id))))
      if (!active()) throw new Error('Favorites session changed')
      for (const row of docs) {
        if (change.kind === 'remove') {
          if (row.exists()) transaction.delete(row.ref)
        } else if (!row.exists()) {
          transaction.set(row.ref, { createdAt: serverTimestamp() })
        }
      }
    })
  }
  return { stop, write }
}
