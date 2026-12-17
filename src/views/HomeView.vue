<script setup>
import HeroCarousel from '../components/HeroCarousel.vue'
import CampaignBanners from '../components/CampaignBanners.vue'
import CampaignGrid from '../components/CampaignGrid.vue'
</script>

<template>
  <main class="home-page">
    <HeroCarousel />
    <CampaignBanners />
    <CampaignGrid />
  </main>
</template>

<style scoped>
.home-page {
  min-height: calc(100vh - 180px);
  padding: 34px 24px 64px;
  background:
    radial-gradient(ellipse at 82% 18%, rgb(249 115 22 / 5%), transparent 34%),
    #faf9f7;
}

@media (max-width: 640px) {
  .home-page {
    min-height: calc(100vh - 150px);
    padding: 18px 14px 40px;
  }
}
</style>
