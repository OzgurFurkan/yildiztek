<script setup lang="ts">
import { categoryPhoto } from '~/data/category-hero-products'
import type { Category } from '~/types/catalog'
import CampaignArtwork from './CampaignArtwork.vue'

defineProps<{
  category: Category
  index: number
}>()
</script>

<template>
  <NuxtLink
    class="campaign-card"
    :class="category.campaignCard.theme"
    :to="`/kategori/${category.slug}`"
    :aria-label="`${category.name} kategorisini incele`"
  >
    <div class="campaign-visual">
      <span class="visual-index">{{ String(index + 1).padStart(2, '0') }}</span>
      <CampaignArtwork
        :icon="category.icon"
        :photo="categoryPhoto(category.slug)"
        :index="String(index + 1).padStart(2, '0')"
        variant="category"
      />
    </div>

    <div class="campaign-info">
      <h3>{{ category.name }}</h3>
      <p>{{ category.campaignCard.description }}</p>
      <div class="campaign-detail" aria-hidden="true">
        <span>{{ category.campaignCard.detail }}</span>
        <i class="pi pi-arrow-up-right"></i>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.campaign-card {
  display: flex;
  min-width: 0;
  min-height: 355px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e8e3dd;
  border-radius: 8px;
  color: inherit;
  background: #fff;
  box-shadow: 0 4px 14px rgb(46 38 31 / 3%);
  text-decoration: none;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

.campaign-card:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.campaign-card:hover {
  transform: translateY(-4px);
  border-color: rgb(249 115 22 / 48%);
  box-shadow: 0 14px 28px rgb(46 38 31 / 9%);
}

.campaign-visual {
  position: relative;
  height: 225px;
  flex: 0 0 auto;
  overflow: hidden;
}

.visual-index {
  position: absolute;
  z-index: 2;
  top: 13px;
  left: 15px;
  color: rgb(77 65 54 / 55%);
  font-size: 10px;
  font-weight: 750;
}

.campaign-gaming .campaign-visual {
  background-color: #eff0ec;
}

.campaign-watch .campaign-visual,
.campaign-coffee .campaign-visual {
  background-color: #f8eee5;
}

.campaign-tv .campaign-visual {
  background-color: #e9ece9;
}

.campaign-stick-vacuum .campaign-visual {
  background-color: #f5eee7;
}

.campaign-info {
  display: flex;
  min-height: 128px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  padding: 16px 17px 15px;
}

h3 {
  margin: 0;
  color: #2d2a27;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
}

.campaign-info p {
  margin: 7px 0 12px;
  color: #706963;
  font-size: 12px;
  line-height: 1.55;
}

.campaign-detail {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid #f0edea;
  color: #d95f0b;
  font-size: 10px;
  font-weight: 750;
}

.campaign-detail i {
  font-size: 11px;
}

@media (max-width: 600px) {
  .campaign-card {
    min-height: 330px;
  }

  .campaign-visual {
    height: 205px;
  }
}
</style>