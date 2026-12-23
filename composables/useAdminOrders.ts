import { computed, onMounted, onScopeDispose, ref } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import { invalidateAdminStock } from '~/composables/useAdminStock'
import type { ApiResponse } from '~/types/api'
import { transitions, type AdminOrder, type OrderStatus } from '~/types/order'

export function useAdminOrders() {
  const app = useNuxtApp()
  const uid = app.$firebaseAuth?.currentUser?.uid
  const base = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/admin/orders'
  const lifetime = new AbortController()
  const rows = ref<AdminOrder[]>([])
  const detail = ref<AdminOrder | null>(null)
  const busy = ref(false)
  const error = ref('')
  const search = ref('')
  const status = ref('')
  const normalize = (text: string) =>
    text.trim().normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i')
  const filtered = computed(() => {
    const term = normalize(search.value)
    return rows.value.filter(
      (row) =>
        (!status.value || row.status === status.value) &&
        normalize(
          [
            row.orderId,
            row.customerUid,
            row.customerName,
            ...row.items.map((item) => item.productName),
          ].join(' '),
        ).includes(term),
    )
  })
  const actions = computed(() => (detail.value ? (transitions[detail.value.status] ?? []) : []))

  async function request<T>(path: string, body?: { expected: OrderStatus; status: OrderStatus }) {
    const user = app.$firebaseAuth?.currentUser
    if (!user || user.uid !== uid) throw new Error()
    const token = await user.getIdToken()
    if (lifetime.signal.aborted || app.$firebaseAuth?.currentUser?.uid !== uid) throw new Error()
    const response = await fetch(base + path, {
      method: body ? 'PATCH' : 'GET',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      redirect: 'error',
      // A cancellation already sent can commit after the user switches to Stock.
      signal: body?.status === 'cancelled'
        ? AbortSignal.timeout(15000)
        : AbortSignal.any([lifetime.signal, AbortSignal.timeout(15000)]),
    })
    if (!response.ok) throw response.status
    const result: ApiResponse<T> = await response.json()
    return result.data
  }

  async function load(order?: AdminOrder, target?: OrderStatus) {
    if (busy.value) return
    busy.value = true
    error.value = ''
    try {
      if (!order) {
        detail.value = null
        rows.value = []
        rows.value = await request<AdminOrder[]>('')
        return
      }
      const path =
        '/' + encodeURIComponent(order.customerUid) + '/' + encodeURIComponent(order.orderId)
      if (target) {
        await request(path, { expected: order.status, status: target })
        if (target === 'cancelled') invalidateAdminStock()
        if (lifetime.signal.aborted) return
      }
      detail.value = await request<AdminOrder>(path)
    } catch (cause) {
      if (cause === 401 || cause === 403) {
        rows.value = []
        detail.value = null
        error.value = 'Yönetici erişimi doğrulanamadı.'
      } else {
        error.value =
          cause === 409
            ? 'Sipariş veya stok değişti. Devam etmeden önce yenileyin.'
            : cause === 404
              ? 'Sipariş bulunamadı.'
              : 'İşlem doğrulanamadı. Güncel durumu görmek için yenileyin.'
      }
    } finally {
      busy.value = false
    }
  }
  onMounted(() => load())
  onScopeDispose(() => lifetime.abort())
  return { filtered, detail, status, search, actions, busy, error, load }
}
