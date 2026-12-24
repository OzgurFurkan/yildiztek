<script setup lang="ts">
import { computed } from 'vue'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import { catalogCategories } from '~/data/categories'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  stockLabel: string
  product: Product
  favorite: boolean
  favoriteBusy: boolean
  favoriteError?: string
}>()
defineEmits<{ toggleFavorite: []; preview: [] }>()

const categoryIcon = computed(
  () => catalogCategories.find((category) => category.slug === props.product.categorySlug)?.icon ?? 'pi-sparkles',
)
</script>

<template>
  <article class="product-card">
    <div class="product-visual" :class="`visual-${product.colorway}`">
      <NuxtLink class="product-visual-link" :to="`/urun/${product.id}`" :aria-label="`${product.name} detaylarını görüntüle`">
        <AtomsProductThumbnail :key="product.id" :images="product.images">
          <CampaignArtwork :icon="categoryIcon" index="" variant="category" />
        </AtomsProductThumbnail>
      </NuxtLink>
      <AtomsProductBadge :label="product.badge" />
      <button
        class="favorite-button"
        :class="{ active: favorite }"
        type="button"
        :aria-label="`${product.name} ${favorite ? 'favorilerden çıkar' : 'favorilere ekle'}`"
        :disabled="favoriteBusy"
        @click="$emit('toggleFavorite')"
      >
        <i class="pi" :class="favorite ? 'pi-heart-fill' : 'pi-heart'" aria-hidden="true"></i>
      </button>
      <button
        class="preview-button"
        type="button"
        aria-haspopup="dialog"
        :aria-label="`${product.name} hızlı bakış`"
        @click="$emit('preview')"
      >
        <i class="pi pi-eye" aria-hidden="true"></i> Hızlı bakış
      </button>
      <p v-if="favoriteError" class="favorite-error" role="alert">
        {{ favoriteError }}
      </p>
    </div>

    <NuxtLink class="product-content-link" :to="`/urun/${product.id}`">
      <div class="product-content">
        <span class="product-brand">{{ product.brand }}</span>
        <AtomsStockLabel compact :label="stockLabel" />
        <h3>{{ product.name }}</h3>
        <p class="product-summary">{{ product.summary }}</p>
        <AtomsRatingScore class="compact" :score="product.rating" />
        <div class="product-price">
          <AtomsPriceTag :amount="product.price" />
          <AtomsPriceTag v-if="product.oldPrice" previous :amount="product.oldPrice" />
        </div>
      </div>
    </NuxtLink>
  </article>
</template>

<style scoped>
.product-card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e9e5e0;
  border-radius: 7px;
  background: #fff;
  transition: border-color 170ms ease, box-shadow 170ms ease, transform 170ms ease;
}

.product-card:hover {
  transform: translateY(-3px);
  border-color: rgb(249 115 22 / 45%);
  box-shadow: 0 12px 25px rgb(48 39 30 / 8%);
}

.product-visual-link:has(.catalog-photo) {
  position: absolute;
  inset: 0;
  padding: 26px 12px 8px;
  background: white;
}

.product-visual-link :deep(.catalog-photo) {
  object-fit: contain;
}

.product-visual-link,
.product-content-link {
  color: inherit;
  text-decoration: none;
}

.product-visual {
  position: relative;
  display: grid;
  height: 220px;
  place-items: center;
  overflow: hidden;
  background: linear-gradient(140deg, #fff8f1, #f8ece0);
}

.product-visual.visual-cool {
  background: linear-gradient(140deg, #f8f8f6, #e8ebe8);
}

.product-badge {
  position: absolute;
  z-index: 1;
  top: 12px;
  left: 12px;
  padding: 5px 8px;
  border-radius: 3px;
  color: #a34a10;
  background: #fff;
  font-size: 9px;
  font-weight: 750;
}

.favorite-button {
  position: absolute;
  z-index: 1;
  top: 9px;
  right: 10px;
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border: 1px solid rgb(55 47 40 / 10%);
  border-radius: 50%;
  color: #615950;
  background: rgb(255 255 255 / 90%);
  cursor: pointer;
  transition: color 150ms ease, border-color 150ms ease;
}

.favorite-button:hover,
.favorite-button.active {
  border-color: #f97316;
  color: #f97316;
}

.preview-button {
  position: absolute;
  z-index: 1;
  bottom: 8px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border: 1px solid rgb(55 47 40 / 12%);
  border-radius: 999px;
  color: #38332f;
  background: rgb(255 255 255 / 94%);
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
  transform: translateX(-50%);
}

.preview-button:hover,
.preview-button:focus-visible {
  border-color: #f97316;
  color: #a34a10;
}

.favorite-button:disabled {
  cursor: default;
}

.favorite-error {
  position: absolute;
  z-index: 1;
  right: 8px;
  bottom: 8px;
  left: 8px;
  margin: 0;
  padding: 6px 8px;
  border-radius: 4px;
  color: #902020;
  background: #fff;
  font-size: 11px;
}

.product-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 15px 16px 16px;
}

.product-brand {
  color: #93887e;
  font-size: 9px;
  font-weight: 750;
  text-transform: uppercase;
}

h3 {
  min-height: 42px;
  margin: 6px 0 0;
  color: #302d2a;
  font-size: 14px;
  font-weight: 690;
  line-height: 1.45;
}

.product-summary {
  min-height: 31px;
  margin: 5px 0 11px;
  color: #827a73;
  font-size: 10px;
  line-height: 1.5;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: auto;
  color: #766e66;
  font-size: 10px;
}

.product-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid #f0edea;
}

.product-price > span {
  color: #292725;
  font-size: 17px;
  font-weight: 750;
}

.product-price del {
  color: #9c948c;
  font-size: 10px;
}

@media (max-width: 600px) {
  .product-visual {
    height: 155px;
  }

  .product-content {
    padding: 12px 11px;
  }

  h3 {
    min-height: 56px;
    font-size: 12px;
  }

  .product-summary {
    min-height: 38px;
    font-size: 9px;
  }

  .product-price > span {
    font-size: 14px;
  }
}
</style>