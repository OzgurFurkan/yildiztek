import type { Timestamp } from 'firebase/firestore'
import type { Address } from './address.ts'
import type { CartQuantity } from './cart.ts'
import type { Product } from './catalog.ts'

export type OrderPath = `users/${string}/orders/${string}`
export type OrderStatus = 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'

export const shippingMethods = {
  standard: { label: 'Standart teslimat', description: 'Tahmini 2–4 iş günü (simülasyon)' },
  express: { label: 'Hızlı teslimat', description: 'Tahmini 1–2 iş günü (simülasyon)' },
} as const
export type ShippingMethod = keyof typeof shippingMethods
export function isShippingMethod(value: unknown): value is ShippingMethod {
  return typeof value === 'string' && Object.hasOwn(shippingMethods, value)
}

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
  readonly stockReturned?: true
  readonly deliveryAddress?: Readonly<Address>
  readonly billingAddress?: Readonly<Address>
  // Orders placed before the shipping step have none.
  readonly shippingMethod?: ShippingMethod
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

export const orderLabels: Record<OrderStatus, string> = {
  confirmed: 'Sipariş Alındı',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoya Verildi',
  delivered: 'Teslim Edildi',
  cancelled: 'İptal Edildi',
}

export const transitions: Record<OrderStatus, readonly OrderStatus[]> = {
  confirmed: ['preparing', 'cancelled'],
  preparing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export interface StatusEvent<T = string> {
  at: T
  from: OrderStatus
  to: OrderStatus
  adminUid: string
}

export interface AdminOrder extends OrderResponse {
  customerUid: string
  customerName?: string
  history?: StatusEvent[]
}
