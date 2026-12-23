import { onMounted, onUnmounted, ref } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import type { OrderResponse } from '~/types/order'
import type { ApiResponse } from '~/types/api'

export function useOrders(uid: string, orderId: string) {
  const app = useNuxtApp()
  const base = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/orders'
  const orders = ref<OrderResponse[]>([])
  const pending = ref(true)
  const error = ref('')
  const lifetime = new AbortController()
  async function load() {
    pending.value = true
    error.value = ''
    try {
      const user = app.$firebaseAuth?.currentUser
      if (!user || user.uid !== uid) throw new Error()
      const token = await user.getIdToken()
      if (lifetime.signal.aborted || app.$firebaseAuth?.currentUser?.uid !== uid) return
      const path = orderId ? '/' + encodeURIComponent(orderId) : ''
      const response = await fetch(base + path, {
        headers: { Authorization: 'Bearer ' + token },
        signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(12000)]),
        cache: 'no-store',
      })
      if (!response.ok) {
        error.value =
          response.status === 404
            ? 'Sipariş bulunamadı.'
            : response.status === 401
              ? 'Oturumunuzu yeniden açın.'
              : 'Sipariş bilgileri alınamadı.'
        return
      }
      const result: ApiResponse<OrderResponse | OrderResponse[]> = await response.json()
      if (!lifetime.signal.aborted && app.$firebaseAuth?.currentUser?.uid === uid) {
        orders.value = Array.isArray(result.data) ? result.data : [result.data]
      }
    } catch {
      error.value = 'Sipariş bilgileri alınamadı. Bağlantınızı kontrol edin.'
    } finally {
      pending.value = false
    }
  }

  onMounted(load)
  onUnmounted(() => lifetime.abort())
  return { orders, pending, error, load }
}
