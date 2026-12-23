<script setup lang="ts">
import type { ApiResponse } from '~/types/api'
import type { Campaign } from '~/types/catalog'
definePageMeta({ key: (route) => route.path })
const slug = String(useRoute().params.slug)
const { data, error } = await useApiFetch<ApiResponse<Campaign>>(
  '/campaigns/' + encodeURIComponent(slug),
  { retry: 0, timeout: 8000 },
)
const item = data.value?.data
if (!item)
  throw createError({ statusCode: error.value?.statusCode === 404 ? 404 : 503, fatal: true })
const category = /^\/kategori\/([a-z0-9-]+)$/.exec(item.href)?.[1]
if (!category) throw createError({ statusCode: 503, fatal: true })
usePageSeo(item.title, item.title + ' için Yıldıztek kataloğundaki ürünleri ve fiyatları incele.')
</script>
<template>
  <TemplatesCollectionTemplate
    v-if="item"
    :title="item.title"
    :category="category"
    :link="item.href"
    :action="item.action"
  />
</template>
