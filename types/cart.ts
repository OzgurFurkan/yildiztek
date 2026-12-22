import type { Product } from './catalog.ts'

export const MAX_CART_QUANTITY = 99

declare const quantityBrand: unique symbol
export type CartQuantity = number & { readonly [quantityBrand]: true }

export function normalizeCartQuantity(value: unknown): CartQuantity | null {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1) return null
  return Math.min(value, MAX_CART_QUANTITY) as CartQuantity
}

/** Document path. The owner and product are identified by the path, not stored fields. */
export type CartItemPath = `users/${string}/cart/${Product['id']}`

/** Stored document. A zero quantity is represented by deleting the document. */
export interface CartItemDocument {
  quantity: CartQuantity
}

/** Pinia-compatible row reconstructed from the document ID and data. */
export interface CartItem extends CartItemDocument {
  productId: Product['id']
}
