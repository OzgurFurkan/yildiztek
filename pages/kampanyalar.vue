<script setup lang="ts">
import type { ApiResponse } from '~/types/api'
import type { Campaign } from '~/types/catalog'
usePageSeo(
  'Kampanyalar',
  'Yıldıztek kampanyalarına göz at ve ilgili kategorilerdeki modelleri karşılaştır.',
)
const { data, error, refresh } = await useApiFetch<ApiResponse<Campaign[]>>('/campaigns', {
  retry: 0,
  timeout: 8000,
})
if (import.meta.server && error.value) setResponseStatus(503)
const links = computed(() =>
  (data.value?.data ?? []).map((item) => ({
    to: '/kampanya/' + encodeURIComponent(item.slug),
    label: item.title,
  })),
)
</script>
<template>
  <TemplatesDirectoryTemplate
    title="Kampanyalar"
    :links="links"
    :failed="!!error"
    @retry="refresh()"
  />
</template>
