import type { ApiResponse } from '~/types/api'
import type { CatalogCategory } from '~/types/catalog'

export function useCatalogCategories() {
  return useApiFetch<ApiResponse<CatalogCategory[]>>('/categories', { retry: 0, timeout: 8000 })
}
