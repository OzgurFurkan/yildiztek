<script setup lang="ts">
import type { ApiResponse } from '~/types/api'
import type { Brand } from '~/types/catalog'
usePageSeo('Markalar', 'Katalogdaki teknoloji markalarını ve her markanın modellerini keşfet.')
const { data, error, refresh } = await useApiFetch<ApiResponse<Brand[]>>('/brands', {
  retry: 0,
  timeout: 8000,
})
if (import.meta.server && error.value) setResponseStatus(503)
const links = computed(() =>
  (data.value?.data ?? []).map((item) => ({
    to: '/marka/' + encodeURIComponent(item.slug),
    label: item.name,
  })),
)
</script>
<template>
  <TemplatesDirectoryTemplate
    title="Markalar"
    :links="links"
    :failed="!!error"
    @retry="refresh()"
  />
</template>
