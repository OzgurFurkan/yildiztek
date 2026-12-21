import { computed } from 'vue'
import type { ApiResponse, PaginatedResponse } from '~/types/api'
import type { Brand, Product } from '~/types/catalog'

export function useMenuCatalog() {
  const options = { immediate: false, retry: 0, timeout: 8000, dedupe: 'defer' } as const
  const products = useApiFetch<PaginatedResponse<Product>>('/products', {
    ...options,
    query: { limit: 100 },
  })
  const brands = useApiFetch<ApiResponse<Brand[]>>('/brands', options)

  function load(retry = false) {
    for (const request of [products, brands]) {
      const status = request.status.value
      if (status === 'idle' || (retry && status !== 'pending' && !Array.isArray(request.data.value?.data))) {
        void request.refresh()
      }
    }
  }

  const catalog = computed(() => {
    const rows = products.data.value?.data
    const records = brands.data.value?.data
    const pending = [products.status.value, brands.status.value].some(
      (status) => status === 'idle' || status === 'pending',
    )
    return {
      pending,
      failed: !pending && (!Array.isArray(rows) || !Array.isArray(records)),
      products: Array.isArray(rows) ? rows.filter((item) =>
        item?.id && typeof item.name === 'string' && item.name.trim() &&
        typeof item.brand === 'string' && item.brand.trim() &&
        Number.isFinite(item.price) && Number.isFinite(item.rating),
      ) : [],
      brands: Array.isArray(records) ? records.filter((item) =>
        typeof item?.name === 'string' && item.href?.startsWith('/arama?'),
      ) : [],
    }
  })

  return { catalog, load }
}
