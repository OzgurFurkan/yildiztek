<script setup lang="ts">
import { computed } from 'vue'
import CategoryTemplate from '~/components/templates/CategoryTemplate.vue'
import type { ApiResponse } from '~/types/api'
import type { Category } from '~/types/catalog'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const param = route.params.slug
const slug = Array.isArray(param) ? param[0] : param
const { data, status, error, refresh } = await useApiFetch<ApiResponse<Omit<Category, 'campaignCard'>>>(
  `/categories/${encodeURIComponent(slug ?? '')}`,
  { lazy: true, retry: 0, timeout: 8000 },
)

const notFound = computed(() => error.value?.statusCode === 404)
if (import.meta.server && error.value) {
  setResponseStatus(notFound.value ? 404 : 503)
}
usePageSeo(() => data.value?.data.name ?? 'Kategori', () => data.value?.data.description ?? 'Kategori ürünlerini incele.')
</script>

<template>
  <main class="category-page">
    <CategoryTemplate v-if="data" :category="data.data" />
    <div v-else-if="status !== 'error'" class="category-status" role="status">
      <p>Kategori yükleniyor…</p>
    </div>
    <div v-else-if="notFound" class="category-status category-not-found" role="status">
      <i class="pi pi-map-marker" aria-hidden="true"></i>
      <h1>Kategori bulunamadı</h1>
      <p>Aradığın kategori mevcut değil veya bağlantı değişmiş olabilir.</p>
      <NuxtLink to="/">Ana sayfaya dön</NuxtLink>
    </div>
    <div v-else class="category-status" role="alert">
      <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
      <h1>Kategori yüklenemedi</h1>
      <p>{{ error?.data ? 'Sunucu isteği tamamlayamadı.' : 'Katalog hizmetine bağlanılamadı.' }}</p>
      <button type="button" @click="refresh()">Tekrar dene</button>
    </div>
  </main>
</template>

<style scoped>
.category-page {
  min-height: calc(100vh - 180px);
  padding: 27px 24px 70px;
  color: #2d2a27;
  background: #faf9f7;
}

.category-status {
  display: flex;
  width: min(100%, 600px);
  min-height: 360px;
  margin: 45px auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  border: 1px solid #eae5df;
  border-radius: 8px;
  background: #fff;
  text-align: center;
}

.category-status > i {
  color: #f97316;
  font-size: 27px;
}

.category-status h1 {
  margin: 15px 0 5px;
  color: #302d2a;
  font-size: 18px;
}

.category-status p {
  margin: 0;
  color: #817a73;
  font-size: 12px;
}

.category-status button,
.category-status a {
  margin-top: 16px;
  padding: 9px 13px;
  border: 0;
  border-radius: 4px;
  color: #fff;
  background: #f97316;
  font-size: 11px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

@media (max-width: 600px) {
  .category-page {
    padding: 20px 14px 45px;
  }
}
</style>
