import type { Timestamp } from 'firebase/firestore'
import type { Address } from './address.ts'
import type { CartQuantity } from './cart.ts'
import type { Product } from './catalog.ts'

export type OrderPath = `users/${string}/orders/${string}`
export type OrderStatus = 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'

/** Values copied from the server catalog at checkout. Prices are integer kuruş. */
export interface OrderItem {
  readonly productId: Product['id']
  readonly productName: Product['name']
  readonly quantity: CartQuantity
  readonly unitPriceKurus: number
}

/** Firestore document body. The server supplies the timestamp and all monetary values. */
export interface OrderDocument<TTimestamp = Timestamp> {
  // Orders placed before address selection have neither snapshot.
  readonly stockDeducted?: true
  readonly deliveryAddress?: Readonly<Address>
  readonly billingAddress?: Readonly<Address>
  readonly items: readonly [OrderItem, ...OrderItem[]]
  readonly currency: 'TRY'
  readonly totalAmountKurus: number
  readonly createdAt: TTimestamp
  readonly status: OrderStatus
  readonly paymentMode: 'simulation'
}

/** The document ID is added when reading the order, never duplicated in the body. */
export interface Order extends OrderDocument {
  readonly orderId: string
}

/** Read-only HTTP representation. List responses omit the address snapshots. */
export interface OrderResponse extends OrderDocument<string> {
  readonly orderId: string
}
