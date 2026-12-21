<script setup lang="ts">
import type { Banner, Campaign, CatalogCategory } from '~/types/catalog'

// undefined while loading, null on an unsuccessful response.
defineProps<{
  categories: CatalogCategory[] | null | undefined
  campaigns: Campaign[] | null | undefined
  banners: Banner[] | null | undefined
}>()

defineEmits<{ retryCategories: []; retryCampaigns: []; retryBanners: [] }>()
</script>

<template>
  <main class="home-page">
    <OrganismsHeroCarousel v-if="campaigns" :campaigns="campaigns" />
    <p v-else-if="campaigns === null" role="alert">
      Kampanyalar yüklenemedi.
      <Button label="Tekrar dene" @click="$emit('retryCampaigns')" />
    </p>
    <p v-else role="status">Kampanyalar yükleniyor…</p>

    <OrganismsCampaignBanners v-if="banners" :banners="banners" />
    <p v-else-if="banners === null" role="alert">
      Fırsatlar yüklenemedi.
      <Button label="Tekrar dene" @click="$emit('retryBanners')" />
    </p>
    <p v-else role="status">Fırsatlar yükleniyor…</p>

    <OrganismsCampaignGrid v-if="categories" :categories="categories" />
    <p v-else-if="categories === null" role="alert">
      Kategoriler yüklenemedi.
      <Button label="Tekrar dene" @click="$emit('retryCategories')" />
    </p>
    <p v-else role="status">Kategoriler yükleniyor…</p>
  </main>
</template>

<style scoped>
.home-page {
  min-height: calc(100vh - 180px);
  padding: 34px 24px 64px;
  background:
    linear-gradient(135deg, rgb(255 255 255 / 65%), transparent 48%),
    #faf9f7;
}

@media (max-width: 640px) {
  .home-page {
    min-height: calc(100vh - 150px);
    padding: 18px 14px 40px;
  }
}
</style>