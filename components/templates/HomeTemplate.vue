<script setup lang="ts">
</script>

<template>
  <main class="home-page">
    <OrganismsHeroCarousel />
    <OrganismsCampaignBanners />
    <OrganismsCampaignGrid />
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