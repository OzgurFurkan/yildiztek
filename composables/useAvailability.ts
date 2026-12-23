import { onMounted, ref, watch } from 'vue'
import { stockLabel } from '~/utils/stockLabel'
import { useRuntimeConfig } from '#imports'
import type { ApiResponse } from '~/types/api'

type Availability = Record<string, boolean | null>

// Batch the visible IDs. Never reuse the previous selection while a request is pending.
export function useAvailability(ids: () => string[]) {
  const url = useRuntimeConfig().public.apiBase.replace(/\/$/, '') + '/stock?ids='
  const availability = ref<Availability>({})
  const lowStock = ref<Record<string,number>>({})
  const loading = ref(true)
  const failed = ref(false)
  const revision = ref(0)
  onMounted(() => {
    watch(
      [() => ids().join(','), revision],
      async (_, __, cleanup) => {
        const controller = new AbortController()
        cleanup(() => controller.abort())
        const keys = ids()
        availability.value = {}
        lowStock.value = {}
        failed.value = false
        loading.value = keys.length > 0
        if (!keys.length) return
        try {
          const response = await fetch(url + encodeURIComponent(keys.join(',')), {
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
            cache: 'no-store',
          })
          if (!response.ok) throw new Error()
          const result: ApiResponse<Availability> & { lowStock?: Record<string,number> } = await response.json()
          if (!controller.signal.aborted) {
            availability.value = result.data
            lowStock.value = result.lowStock ?? {}
          }
        } catch {
          if (!controller.signal.aborted) failed.value = true
        } finally {
          if (!controller.signal.aborted) loading.value = false
        }
      },
      { immediate: true },
    )
  })
  function label(id: string) {
    if (loading.value) return 'Stok kontrol ediliyor…'
    const value = availability.value[id]
    if (value !== true) return stockLabel(value === false ? 0 : null)
    const quantity = lowStock.value[id]
    return quantity ? stockLabel(quantity) : 'Stokta var'
  }
  return { availability, loading, failed, label, retry: () => revision.value++ }
}
