import { computed, onScopeDispose, ref, watch } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import { useCartStore } from '~/stores/cart'
import { sampleProducts } from '~/data/products'
import { normalizeCartQuantity, type CartItem } from '~/types/cart'
import { isShippingMethod, orderLabels, type Order, type ShippingMethod } from '~/types/order'
import type { Address } from '~/types/address'

interface Attempt {
  key: string
  items: CartItem[]
  deliveryAddressId?: string
  billingAddressId?: string
  shippingMethod?: ShippingMethod
}
type Receipt = Pick<Order, 'orderId' | 'totalAmountKurus'> & { title: string }
const products = new Map(sampleProducts.map((product) => [product.id, product]))
const storageKey = (uid: string) => 'yildiztek:checkout:' + uid

export function readPendingOrder(uid: string): Attempt | null {
  try {
    const saved = sessionStorage.getItem(storageKey(uid))
    if (!saved) return null
    const { key, items, deliveryAddressId, billingAddressId, shippingMethod } = JSON.parse(saved) as Attempt
    if (shippingMethod !== undefined && !isShippingMethod(shippingMethod)) return null
    const ids = [deliveryAddressId, billingAddressId]
    if (
      ids.some((id) => id !== undefined) &&
      !ids.every((id) => typeof id === 'string' && /^[a-zA-Z0-9]{20}$/.test(id))
    )
      return null
    if (
      typeof key !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(key) ||
      !Array.isArray(items) ||
      !items.length
    )
      return null
    if (
      !items.every(
        ({ productId, quantity }) =>
          typeof productId === 'string' && quantity && normalizeCartQuantity(quantity) === quantity,
      )
    )
      return null
    return {
      key,
      deliveryAddressId,
      billingAddressId,
      shippingMethod,
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    }
  } catch {
    return null
  }
}

export function useCheckout(uid: string) {
  const lifetime = new AbortController()
  onScopeDispose(() => lifetime.abort())
  const cart = useCartStore()
  const app = useNuxtApp()
  const endpoint = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/orders'
  const pending = ref(readPendingOrder(uid))
  const busy = ref(false)
  const receipt = ref<Receipt | null>(null)
  const error = ref('')
  const selection = ref<{ delivery: Address; billing: Address } | null>(null)
  /** Highlighted option; `shipping` is set once the customer confirms it. */
  const shippingChoice = ref<ShippingMethod>('standard')
  const shipping = ref<ShippingMethod | null>(null)
  const payment = computed(() => !!pending.value || (!!selection.value && !!shipping.value))
  function confirmShipping() {
    if (selection.value) shipping.value = shippingChoice.value
  }
  function proceed(delivery: Address, billing: Address) {
    if (
      pending.value ||
      busy.value ||
      cart.disabled ||
      changed.value ||
      unavailable.value ||
      !rows.value.length
    )
      return
    selection.value = { delivery, billing }
    shipping.value = null
    error.value = ''
  }
  const current = computed(() =>
    cart.items
      .map(({ productId, quantity }) => ({ productId, quantity }))
      .sort((a, b) => a.productId.localeCompare(b.productId)),
  )
  const review = ref<CartItem[] | null>(pending.value?.items ?? null)
  const changed = computed(() => JSON.stringify(review.value) !== JSON.stringify(current.value))
  const rows = computed(() =>
    (review.value ?? []).map(({ productId, quantity }) => {
      const product = products.get(productId)
      return {
        productId,
        quantity,
        name: product?.name ?? productId,
        unit: product ? Math.round(product.price * 100) : 0,
      }
    }),
  )
  const total = computed(() => rows.value.reduce((sum, row) => sum + row.unit * row.quantity, 0))
  const unavailable = computed(() => rows.value.some((row) => !row.unit))

  function refresh() {
    if (busy.value || pending.value || cart.disabled) return
    review.value = current.value
    selection.value = null
    error.value = ''
  }
  watch(
    [current, () => cart.disabled],
    () => {
      if (!review.value?.length && !receipt.value) refresh()
    },
    { immediate: true },
  )

  function forget(attempt: Attempt) {
    pending.value = null
    if (readPendingOrder(uid)?.key === attempt.key) sessionStorage.removeItem(storageKey(uid))
  }

  async function submit() {
    if (busy.value || receipt.value || !review.value?.length) return
    if (!pending.value && (!payment.value || cart.disabled || changed.value || unavailable.value))
      return
    busy.value = true
    error.value = ''
    try {
      const user = app.$firebaseAuth?.currentUser
      if (user?.uid !== uid) {
        error.value = 'Oturum doğrulanamadı. Lütfen tekrar giriş yapın.'
        return
      }
      const token = await user.getIdToken()
      if (lifetime.signal.aborted || app.$firebaseAuth?.currentUser?.uid !== uid) return
      if (!pending.value && (changed.value || cart.disabled)) return
      if (!pending.value && !payment.value) return
      const attempt = pending.value ?? {
        key: crypto.randomUUID(),
        items: review.value,
        deliveryAddressId: selection.value?.delivery.addressId,
        billingAddressId: selection.value?.billing.addressId,
        shippingMethod: shipping.value ?? undefined,
      }
      // Save before sending. A successful transaction may empty the cart before the response arrives.
      sessionStorage.setItem(storageKey(uid), JSON.stringify(attempt))
      pending.value = attempt
      const response = await fetch(endpoint, {
        method: 'POST',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(20000)]),
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
          'Idempotency-Key': attempt.key,
        },
        body: JSON.stringify({
          items: attempt.items,
          deliveryAddressId: attempt.deliveryAddressId,
          billingAddressId: attempt.billingAddressId,
          shippingMethod: attempt.shippingMethod,
        }),
      })
      if (lifetime.signal.aborted) return
      if ([400, 409, 422].includes(response.status)) {
        const result = (await response.json()) as { error?: { code?: string } }
        forget(attempt)
        selection.value = null
        if (result.error?.code === 'INSUFFICIENT_STOCK') {
          error.value = 'Sepetinizdeki ürünler için stok yetersiz. Lütfen adetleri kontrol edin.'
          return
        }
        if (result.error?.code === 'INVALID_ADDRESS' || result.error?.code === 'ADDRESS_REQUIRED') {
          error.value = 'Adres seçimi geçersiz. Teslimat ve fatura adreslerinizi yeniden seçin.'
          return
        }
        error.value =
          response.status === 409
            ? 'Sepet veya sipariş isteği değişti. Sepetinizi yeniden kontrol edin.'
            : 'Ürünler doğrulanamadı. Sepetinizi kontrol edin.'
        return
      }
      if (response.status === 401) {
        error.value = 'Oturum doğrulanamadı. Yeniden giriş yapıp aynı isteği deneyin.'
        return
      }
      if (![200, 201].includes(response.status)) throw new Error()
      const { data } = (await response.json()) as {
        data: Pick<Order, 'orderId' | 'currency' | 'status' | 'paymentMode' | 'totalAmountKurus'>
      }
      if (lifetime.signal.aborted) return
      if (
        data.orderId !== attempt.key ||
        data.currency !== 'TRY' ||
        !Object.hasOwn(orderLabels, data.status) ||
        data.paymentMode !== 'simulation' ||
        !Number.isSafeInteger(data.totalAmountKurus) ||
        data.totalAmountKurus <= 0
      )
        throw new Error()
      receipt.value = {
        orderId: data.orderId,
        totalAmountKurus: data.totalAmountKurus,
        title: data.status === 'confirmed' ? 'Siparişiniz onaylandı' : orderLabels[data.status],
      }
      forget(attempt)
    } catch {
      error.value = pending.value
        ? 'Sipariş sonucu doğrulanamadı. Aynı isteği tekrar deneyin.'
        : 'Sipariş gönderilemedi. Oturumunuzu ve tarayıcı depolama izinlerini kontrol edin.'
    } finally {
      busy.value = false
    }
  }

  return {
    busy,
    receipt,
    pending,
    error,
    rows,
    total,
    unavailable,
    changed,
    refresh,
    submit,
    selection,
    payment,
    proceed,
    shippingChoice,
    shipping,
    confirmShipping,
  }
}
