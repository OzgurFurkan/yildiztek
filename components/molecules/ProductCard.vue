<script setup lang="ts">
import { computed } from 'vue'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import { catalogCategories } from '~/data/categories'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  stockLabel: string
  product: Product
}>()

const categoryIcon = computed(
  () => catalogCategories.find((category) => category.slug === props.product.categorySlug)?.icon ?? 'pi-sparkles',
)

function formatPrice(price: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(price)
}
</script>

<template>
  <article class="product-card">
    <div class="product-visual" :class="`visual-${product.colorway}`">
      <NuxtLink class="product-visual-link" :to="`/urun/${product.id}`" :aria-label="`${product.name} detaylarını görüntüle`">
        <CampaignArtwork :icon="categoryIcon" index="" variant="category" />
      </NuxtLink>
      <span class="product-badge">{{ product.badge }}</span>
      <button class="favorite-button" type="button" :aria-label="`${product.name} favorilere ekle`">
        <i class="pi pi-heart" aria-hidden="true"></i>
      </button>
    </div>

    <NuxtLink class="product-content-link" :to="`/urun/${product.id}`">
      <div class="product-content">
        <span class="product-brand">{{ product.brand }}</span>
        <small>{{ stockLabel }}</small>
        <h3>{{ product.name }}</h3>
        <p class="product-summary">{{ product.summary }}</p>
        <div
          class="product-rating"
          :aria-label="`Demo puan: 5 üzerinden ${product.rating}`"
        >
          <i class="pi pi-star-fill" aria-hidden="true"></i>
          <strong>{{ product.rating.toLocaleString('tr-TR') }}</strong>
          <span>Demo puan</span>
        </div>
        <div class="product-price">
          <span>{{ formatPrice(product.price) }}</span>
          <del v-if="product.oldPrice">{{ formatPrice(product.oldPrice) }}</del>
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

.favorite-button:hover {
  border-color: #f97316;
  color: #f97316;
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

.product-rating i {
  color: #f39b27;
  font-size: 10px;
}

.product-rating strong {
  color: #403b36;
  font-weight: 700;
}

.product-rating span {
  color: #938b83;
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