import type { Timestamp } from 'firebase/firestore'
import type { Product } from './catalog.ts'

export type ReviewRating = 1 | 2 | 3 | 4 | 5

/** What the review form collects. */
export interface ReviewInput {
  rating: ReviewRating
  comment: string
}

/** Stored at reviews/{userId}_{productId}, so a user has one review per product. */
export interface ReviewDocument extends ReviewInput {
  productId: Product['id']
  userId: string
  authorName: string
  createdAt: Timestamp
}

export interface Review extends Omit<ReviewDocument, 'createdAt'> {
  id: string
  /** ISO 8601 */
  createdAt: string
}
