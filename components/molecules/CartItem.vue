<script setup lang="ts">
import { computed } from 'vue'
import CampaignArtwork from './CampaignArtwork.vue'
import { catalogCategories } from '~/data/categories'
import type { Product } from '~/types/catalog'
import { MAX_CART_QUANTITY } from '~/types/cart'
import { formatCartPrice } from '~/utils/formatCartPrice'

const props = defineProps<{ product: Product; quantity: number; disabled: boolean }>()
const emit = defineEmits<{
  increase: []
  decrease: []
  remove: []
}>()

const icon = computed(() =>
  catalogCategories.find((category) => category.slug === props.product.categorySlug)?.icon ?? 'pi-sparkles',
)
</script>

<template>
  <li class="item">
    <NuxtLink class="product" :to="`/urun/${product.id}`">
      <div class="thumbnail">
        <AtomsProductThumbnail :key="product.id" :images="product.images">
          <CampaignArtwork :icon="icon" index="" variant="category" />
        </AtomsProductThumbnail>
      </div>
      <div>
        <strong>{{ product.name }}</strong>
        <span>{{ product.badge }} · {{ formatCartPrice(product.price) }} / adet</span>
      </div>
    </NuxtLink>
    <div class="quantity" role="group" :aria-label="`${product.name} adedi`">
      <button type="button" aria-label="Adedi azalt" :disabled="disabled" @click="emit('decrease')">
        <i class="pi pi-minus" aria-hidden="true"></i>
      </button>
      <span>{{ quantity }}</span>
      <button
        type="button"
        aria-label="Adedi artır"
        :disabled="disabled || quantity >= MAX_CART_QUANTITY"
        @click="emit('increase')"
      >
        <i class="pi pi-plus" aria-hidden="true"></i>
      </button>
    </div>
    <div class="subtotal">
      <span>Ara toplam</span>
      <strong>{{ formatCartPrice(product.price * quantity) }}</strong>
    </div>
    <button class="remove" type="button" :disabled="disabled" :aria-label="`${product.name} ürününü sil`" @click="emit('remove')">
      <i class="pi pi-trash" aria-hidden="true"></i>
    </button>
    <small v-if="quantity >= MAX_CART_QUANTITY" role="status">
      Bu ürün için {{ MAX_CART_QUANTITY }} adet sınırına ulaştınız.
    </small>
  </li>
</template>

<style scoped>
.item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(100px, auto) auto;
  align-items: center;
  gap: 18px;
  padding: 20px;
  background: white;
}

.item + .item {
  border-top: 1px solid var(--yildiztek-border);
}

.product {
  display: flex;
  align-items: center;
  gap: 14px;
  color: inherit;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.thumbnail {
  flex: none;
  width: 80px;
  height: 80px;
  overflow: hidden;
  border-radius: 8px;
}

.thumbnail :deep(.artwork-icon) {
  width: 54px;
  font-size: 24px;
}

.thumbnail :deep(.artwork-signature) {
  display: none;
}

.product span,
.subtotal span {
  display: block;
  margin: 5px 0;
  color: #68615c;
  font-size: 13px;
}

.subtotal {
  text-align: right;
}

.quantity {
  display: flex;
  align-items: center;
  border: 1px solid var(--yildiztek-control-border);
  border-radius: 8px;
}

.quantity span {
  min-width: 26px;
  text-align: center;
  font-weight: 600;
}

button {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 8px;
  color: var(--yildiztek-action-text);
  background: transparent;
  cursor: pointer;
}

small {
  grid-column: 1 / -1;
  color: #a44100;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

button:enabled:hover {
  background: var(--yildiztek-orange-soft);
}

.product:hover strong {
  text-decoration: underline;
}

@media (max-width: 760px) {
  .item {
    grid-template-columns: 1fr auto;
    gap: 12px;
    padding: 14px;
  }

  .product {
    gap: 10px;
  }

  .thumbnail {
    width: 60px;
    height: 60px;
  }

  .remove {
    grid-area: 1 / 2;
    justify-self: end;
  }

  .quantity {
    justify-self: start;
  }
}
</style>
