<script setup lang="ts">
import type { Product } from '~/types/catalog'
import type { PaginatedResponse } from '~/types/api'
const props = defineProps<{
  title: string
  brand?: string
  category?: string
  link: string
  action: string
}>()
const page = ref(1)
const query = computed(() => ({
  brand: props.brand,
  category: props.category,
  page: page.value,
  limit: 8,
}))
const { data, status, refresh } = await useApiFetch<PaginatedResponse<Product>>('/products', {
  query,
  retry: 0,
  timeout: 8000,
  dedupe: 'cancel',
})
if (import.meta.server && status.value === 'error') setResponseStatus(503)
</script>
<template>
  <main class="collection">
    <h1>{{ title }}</h1>
    <NuxtLink :to="link">{{ action }}</NuxtLink>
    <AtomsStatusMessage v-if="status === 'pending'">Ürünler yükleniyor…</AtomsStatusMessage>
    <div v-else-if="status === 'error'">
      <AtomsErrorMessage>Ürünler yüklenemedi.</AtomsErrorMessage
      ><AtomsRetryButton @click="refresh()" />
    </div>
    <template v-else-if="data?.data.length">
      <p aria-live="polite">{{ data.pagination.total }} ürün</p>
      <OrganismsProductGrid :products="data.data" />
      <MoleculesCatalogPagination
        :page="data.pagination.page"
        :pages="data.pagination.totalPages"
        @select="page = $event"
      />
    </template>
    <AtomsStatusMessage v-else>Bu seçime ait ürün bulunamadı.</AtomsStatusMessage>
  </main>
</template>
<style scoped>
.collection {
  max-width: 1288px;
  padding: 26px 20px 60px;
  margin: auto;
  min-height: 45vh;
}
h1 {
  font-size: clamp(24px, 4vw, 32px);
}
a {
  color: #984000;
  text-underline-offset: 4px;
}
</style>
