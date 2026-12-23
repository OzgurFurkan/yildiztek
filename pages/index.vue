<script setup lang="ts">
import type { ApiResponse } from '~/types/api'
import type { Banner, Campaign } from '~/types/catalog'

const options = { retry: 0, timeout: 8000 }
const [categories, campaigns, banners] = await Promise.all([
  useCatalogCategories(),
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
    :categories="section(categories.data.value, categories.status.value)"
    :campaigns="section(campaigns.data.value, campaigns.status.value)"
    :banners="section(banners.data.value, banners.status.value)"
    @retry-categories="categories.refresh()"
    @retry-campaigns="campaigns.refresh()"
    @retry-banners="banners.refresh()"
  />
</template>
