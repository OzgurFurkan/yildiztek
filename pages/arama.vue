<script setup lang="ts">
import { computed, watch } from 'vue'
import SearchResultsTemplate from '~/components/templates/SearchResultsTemplate.vue'
import brandData from '~/server-api/data/brands.json'
import type { PaginatedResponse } from '~/types/api'
import type { Product } from '~/types/catalog'

const route = useRoute()
const query = computed(() => {
  const value = route.query.q
  return typeof value === 'string' ? value.trim() : ''
})

const brand = computed(() => brandData.find((item) => item.slug === route.query.brand)?.name)
const category = computed(() => {
  const value = route.query.category
  return typeof value === 'string' ? value.trim() || undefined : undefined
})
const page = ref(1)
const params = computed(() => ({
  q: query.value,
  brand: brand.value,
  category: category.value,
  limit: 12,
  page: page.value,
}))
const { data, status, refresh, clear } = await useApiFetch<PaginatedResponse<Product>>('/products', {
  query: params,
  immediate: Boolean(query.value),
  lazy: true,
  watch: false,
  dedupe: 'cancel',
  retry: 0,
  timeout: 8000,
})

watch([query, brand, category], () => {
  page.value = 1
  if (query.value) void refresh()
  else clear()
})

function selectPage(next: number) {
  page.value = next
  void refresh()
}

if (import.meta.server && status.value === 'error') setResponseStatus(503)

usePageSeo(() => query.value ? query.value + ' arama sonuçları' : 'Ürün ara', 'Yıldıztek kataloğunda marka ve ürün adına göre ara.')
</script>

<template>
  <SearchResultsTemplate
    :query="query"
    :products="data?.data ?? []"
    :total="data?.pagination.total ?? 0"
    :status="status"
    :pagination="data?.pagination"
    @select="selectPage"
    @retry="refresh()"
  />
</template>
