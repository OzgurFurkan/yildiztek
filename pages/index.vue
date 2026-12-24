<script setup lang="ts">
import { useCatalogStore } from '~/stores/catalog'
import type { ApiResponse } from '~/types/api'
import type { Banner, Campaign } from '~/types/catalog'

const options = { retry: 0, timeout: 8000 }
const catalog = useCatalogStore()
const [, campaigns, banners] = await Promise.all([
  catalog.loadCategories(),
  useApiFetch<ApiResponse<Campaign[]>>('/campaigns', options),
  useApiFetch<ApiResponse<Banner[]>>('/banners', options),
])

function section<T>(response: ApiResponse<T[]> | undefined | null, status: string) {
  if (status === 'pending' || status === 'idle') return undefined
  return status === 'success' && Array.isArray(response?.data) ? response.data : null
}
usePageSeo('Teknoloji mağazası', 'Telefon, bilgisayar ve ev teknolojilerini keşfet. Yıldıztek eğitim kataloğundaki modelleri karşılaştır.')
</script>

<template>
  <TemplatesHomeTemplate
    :categories="
      catalog.categoriesStatus === 'success'
        ? catalog.categories
        : catalog.categoriesStatus === 'error'
          ? null
          : undefined
    "
    :campaigns="section(campaigns.data.value, campaigns.status.value)"
    :banners="section(banners.data.value, banners.status.value)"
    @retry-categories="catalog.loadCategories(true)"
    @retry-campaigns="campaigns.refresh()"
    @retry-banners="banners.refresh()"
  />
</template>
