import type { Timestamp } from 'firebase/firestore'
import type { Product } from './catalog.ts'

/** Document path. The owner and product are identified by the path, not stored fields. */
export type FavoritePath = `users/${string}/favorites/${Product['id']}`

/** Stored document. Removing a favorite deletes the document. */
export interface FavoriteDocument {
  createdAt: Timestamp
}

export type FavoriteChange =
  | { kind: 'add' | 'remove'; productId: Product['id'] }
  | { kind: 'merge'; ids: Product['id'][] }
