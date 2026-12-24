<script setup lang="ts">
import { computed } from 'vue'
import ProductDetailTemplate from '~/components/templates/ProductDetailTemplate.vue'
import type { ApiResponse } from '~/types/api'
import type { Product, ProductVariants } from '~/types/catalog'

definePageMeta({ key: (route) => route.path })

const param = useRoute().params.id
const id = Array.isArray(param) ? param[0] : param
const { data, status, error, refresh } = await useApiFetch<ApiResponse<Product>>(
  '/products/' + encodeURIComponent(id ?? ''),
  { lazy: true, retry: 0, timeout: 8000 },
)

// Optional: a failure here only hides the variant buttons.
const { data: variants } = await useApiFetch<ApiResponse<ProductVariants | null>>(
  '/products/' + encodeURIComponent(id ?? '') + '/variants',
  { lazy: true, retry: 0, timeout: 8000 },
)

const notFound = computed(() => error.value?.statusCode === 404)
if (import.meta.server && error.value) {
  setResponseStatus(notFound.value ? 404 : 503)
}
usePageSeo(() => data.value?.data.name ?? 'Ürün', () => data.value?.data.summary ?? 'Ürün özelliklerini incele.')
</script>

<template>
  <ProductDetailTemplate v-if="data" :product="data.data" :variants="variants?.data ?? null" />
  <main v-else class="product-status">
    <p v-if="status === 'pending' || status === 'idle'" role="status">Ürün yükleniyor…</p>
    <template v-else-if="notFound">
      <h1>Ürün bulunamadı</h1>
      <NuxtLink to="/">Ana sayfaya dön</NuxtLink>
    </template>
    <div v-else role="alert">
      <h1>Ürün bilgileri yüklenemedi</h1>
      <p>Katalog hizmetine şu anda ulaşılamıyor.</p>
      <AtomsRetryButton @click="refresh()" />
    </div>
  </main>
</template>

<style scoped>
.product-status {
  min-height: 45vh;
  padding: 64px 24px;
  text-align: center;
  color: #2d2a27;
}

.product-status a {
  color: inherit;
  text-decoration-color: #ff6000;
}
</style>
