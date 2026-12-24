import type { DocumentData, Firestore, WithFieldValue } from 'firebase/firestore'
import type { Review, ReviewDocument, ReviewInput, ReviewRating } from '../types/review'

export const REVIEW_MIN_LENGTH = 3
export const REVIEW_MAX_LENGTH = 1000

export function reviewCommentError(value: string): string {
  const length = Array.from(value.trim()).length
  if (length < REVIEW_MIN_LENGTH) return `Yorumunuz en az ${REVIEW_MIN_LENGTH} karakter olmalı.`
  if (length > REVIEW_MAX_LENGTH) return `Yorumunuz en fazla ${REVIEW_MAX_LENGTH} karakter olabilir.`
  return ''
}

export function isReviewRating(value: unknown): value is ReviewRating {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

function toReview(id: string, data: DocumentData): Review | null {
  const productId: unknown = data.productId
  const userId: unknown = data.userId
  const authorName: unknown = data.authorName
  const rating: unknown = data.rating
  const comment: unknown = data.comment
  const createdAt: unknown = data.createdAt
  if (
    typeof productId !== 'string' ||
    typeof userId !== 'string' ||
    typeof authorName !== 'string' ||
    typeof comment !== 'string' ||
    !isReviewRating(rating) ||
    !createdAt ||
    typeof createdAt !== 'object' ||
    !('toDate' in createdAt) ||
    typeof createdAt.toDate !== 'function'
  )
    return null
  const date = createdAt.toDate() as Date
  return { id, productId, userId, authorName, rating, comment, createdAt: date.toISOString() }
}

/** Newest first. Sorted here so that no composite index is needed. */
export async function fetchReviews(
  db: Firestore,
  field: 'productId' | 'userId',
  value: string,
): Promise<Review[]> {
  const { collection, getDocsFromServer, query, where } = await import('firebase/firestore')
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const snapshot = await Promise.race([
      getDocsFromServer(query(collection(db, 'reviews'), where(field, '==', value))),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Review request timed out')), 12000)
      }),
    ])
    return snapshot.docs
      .flatMap((row) => toReview(row.id, row.data()) ?? [])
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } finally {
    clearTimeout(timer)
  }
}

/** Transactions fail while offline instead of leaving the form waiting. */
export async function createReview(
  db: Firestore,
  userId: string,
  productId: string,
  input: ReviewInput,
): Promise<'created' | 'exists' | 'no-profile'> {
  const { doc, runTransaction, serverTimestamp } = await import('firebase/firestore')
  const review = doc(db, 'reviews', `${userId}_${productId}`)
  return runTransaction(db, async (transaction) => {
    // All reads precede writes. The rules require the name stored in the profile.
    const existing = await transaction.get(review)
    const profile = await transaction.get(doc(db, 'users', userId))
    if (existing.exists()) return 'exists'
    const authorName: unknown = profile.get('displayName')
    if (typeof authorName !== 'string') return 'no-profile'
    const data = {
      productId,
      userId,
      authorName,
      rating: input.rating,
      comment: input.comment.trim(),
      createdAt: serverTimestamp(),
    } satisfies WithFieldValue<ReviewDocument>
    transaction.set(review, data)
    return 'created'
  })
}

export async function deleteReview(db: Firestore, id: string) {
  const { doc, runTransaction } = await import('firebase/firestore')
  await runTransaction(db, async (transaction) => {
    transaction.delete(doc(db, 'reviews', id))
  })
}
