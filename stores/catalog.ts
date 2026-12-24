import { defineStore } from 'pinia'
import { computed, ref, type Ref } from 'vue'
import { useNuxtApp, useRuntimeConfig } from '#imports'
import type { ApiResponse, PaginatedResponse } from '../types/api'
import type {
  Brand,
  CatalogCategory,
  MenuCatalog,
  Product,
  ProductFilterState,
} from '../types/catalog'

type LoadStatus = 'idle' | 'pending' | 'success' | 'error'

const defaultFilters: ProductFilterState = { brand: 'all', price: 'all', sort: 'featured' }

export const useCatalogStore = defineStore('catalog', () => {
  const app = useNuxtApp()
  const baseURL = useRuntimeConfig().public.apiBase

  function resource<T>(path: string, query?: Record<string, number>) {
    const rows: Ref<T[]> = ref([])
    const status = ref<LoadStatus>('idle')
    let request: Promise<void> | undefined

    async function fetchRows() {
      status.value = 'pending'
      try {
        const response = await $fetch<ApiResponse<T[]> | PaginatedResponse<T>>(path, {
          baseURL,
          query,
          retry: 0,
          timeout: 8000,
        })
        if (!Array.isArray(response?.data)) throw new Error('Unexpected catalog response')
        rows.value = response.data
        status.value = 'success'
      } catch {
        status.value = 'error'
      }
    }

    // Concurrent callers share one request. A failed one is repeated only on retry.
    function load(retry = false) {
      if (request) return request
      if (status.value === 'success' || (status.value === 'error' && !retry))
        return Promise.resolve()
      request = fetchRows().finally(() => {
        request = undefined
      })
      return request
    }

    return { rows, status, load }
  }

  const categoryList = resource<CatalogCategory>('/categories')
  const productList = resource<Product>('/products', { limit: 100 })
  const brandList = resource<Brand>('/brands')

  function loadCategories(retry = !app.isHydrating) {
    return categoryList.load(retry)
  }

  function loadMenu(retry = false) {
    void productList.load(retry)
    void brandList.load(retry)
  }

  const menu = computed<MenuCatalog>(() => {
    const pending = [productList.status.value, brandList.status.value].some(
      (status) => status === 'idle' || status === 'pending',
    )
    return {
      pending,
      failed:
        !pending && (productList.status.value === 'error' || brandList.status.value === 'error'),
      products: productList.rows.value.filter(
        (item) =>
          item?.id && typeof item.name === 'string' && item.name.trim() &&
          typeof item.brand === 'string' && item.brand.trim() &&
          Number.isFinite(item.price) && Number.isFinite(item.rating),
      ),
      brands: brandList.rows.value.filter(
        (item) => typeof item?.name === 'string' && item.href?.startsWith('/arama?'),
      ),
    }
  })

  const filters = ref<ProductFilterState>({ ...defaultFilters })

  function setFilters(next: ProductFilterState) {
    filters.value = { ...next }
  }

  function resetFilters() {
    setFilters(defaultFilters)
  }

  return {
    // Returned so Pinia carries server-rendered menu data to the browser.
    categories: categoryList.rows,
    categoriesStatus: categoryList.status,
    menuProducts: productList.rows,
    menuProductsStatus: productList.status,
    menuBrands: brandList.rows,
    menuBrandsStatus: brandList.status,
    menu,
    loadCategories,
    loadMenu,
    filters,
    setFilters,
    resetFilters,
  }
})
