<script setup lang="ts">
import type { ApiResponse } from '~/types/api'
import type { Brand } from '~/types/catalog'
definePageMeta({ key: (route) => route.path })
const slug = String(useRoute().params.slug)
const { data, error } = await useApiFetch<ApiResponse<Brand>>(
  '/brands/' + encodeURIComponent(slug),
  { retry: 0, timeout: 8000 },
)
const item = data.value?.data
if (!item)
  throw createError({ statusCode: error.value?.statusCode === 404 ? 404 : 503, fatal: true })

usePageSeo(item.name, item.name + ' için Yıldıztek kataloğundaki ürünleri ve fiyatları incele.')
</script>
<template>
  <TemplatesCollectionTemplate
    v-if="item"
    :title="item.name"
    :brand="item.name"
    link="/markalar"
    action="Tüm markalar"
  />
</template>
