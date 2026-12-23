<script setup lang="ts">
import { categoryPhoto } from '~/data/category-hero-products'
import CampaignArtwork from './CampaignArtwork.vue'

defineProps<{
  action: string
  href: string
  description: string
  eyebrow: string
  icon: string
  index: string
  theme: 'banner-renewed' | 'banner-computers'
  title: string
  visualVariant: 'banner-phone' | 'banner-laptop'
}>()
</script>

<template>
  <article class="banner-card" :class="theme">
    <div class="banner-copy">
      <p class="banner-eyebrow"><span></span>{{ eyebrow }}</p>
      <h3>{{ title }}</h3>
      <p class="banner-description">{{ description }}</p>
      <NuxtLink
        class="banner-action"
        :to="href"
      >
        <span>{{ action }}</span>
        <i class="pi pi-arrow-right" aria-hidden="true"></i>
      </NuxtLink>
    </div>
    <div class="banner-art">
      <CampaignArtwork :photo="categoryPhoto(href.split('/').at(-1) ?? '')" :icon="icon" :index="index" :variant="visualVariant" />
    </div>
    <span class="banner-number" aria-hidden="true">{{ index }}</span>
  </article>
</template>

<style scoped>
.banner-card {
  position: relative;
  display: grid;
  min-height: 260px;
  grid-template-columns: 1.05fr 0.95fr;
  overflow: hidden;
  border: 1px solid rgb(54 47 40 / 8%);
  border-radius: 9px;
  isolation: isolate;
}

.banner-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 28px 0 28px 30px;
}

.banner-eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  color: #83624e;
  font-size: 10px;
  font-weight: 750;
}

.banner-eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f97316;
}

h3 {
  max-width: 250px;
  margin: 14px 0 8px;
  color: #2b2927;
  font-size: 25px;
  font-weight: 730;
  line-height: 1.12;
}

.banner-description {
  max-width: 265px;
  margin: 0;
  color: #625c56;
  font-size: 12px;
  line-height: 1.6;
}

.banner-action {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  color: #d95f0b;
  text-decoration: none;
  font-size: 11px;
  font-weight: 750;
}

.banner-action i {
  font-size: 11px;
  transition: transform 160ms ease;
}

.banner-card:hover .banner-action i {
  transform: translateX(4px);
}

.banner-art {
  min-width: 0;
  overflow: hidden;
}

.banner-number {
  position: absolute;
  z-index: 2;
  right: 16px;
  bottom: 12px;
  color: rgb(63 53 43 / 45%);
  font-size: 10px;
  font-weight: 750;
}

.banner-renewed {
  background: linear-gradient(112deg, #fff8f1, #fff0e4 58%, #f5d8c3);
}

.banner-computers {
  background: linear-gradient(112deg, #f8f8f6, #f0f0ec 58%, #dcdfdb);
}

@media (max-width: 760px) {
  .banner-card {
    min-height: 230px;
  }
}

@media (max-width: 460px) {
  .banner-card {
    min-height: 210px;
    grid-template-columns: 1.1fr 0.9fr;
  }

  .banner-copy {
    padding: 22px 0 22px 18px;
  }

  h3 {
    margin-top: 11px;
    font-size: 21px;
  }

  .banner-description {
    font-size: 11px;
  }

  .banner-action {
    gap: 7px;
    margin-top: 14px;
    font-size: 10px;
  }
}
</style>