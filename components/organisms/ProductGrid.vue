<script setup lang="ts">
import { ref } from 'vue'
import ProductCard from '~/components/molecules/ProductCard.vue'
import ProductQuickView from '~/components/organisms/ProductQuickView.vue'
import { useFavoritesStore } from '~/stores/favorites'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  products: Product[]
}>()
const favorites = useFavoritesStore()
const { availability, label } = useAvailability(() => props.products.map(p => p.id))
const previewed = ref<Product | null>(null)
</script>

<template>
  <div class="product-grid">
    <ProductCard
      v-for="product in products"
      :key="product.id"
      :product="product"
      :stock-label="label(product.id)"
      :favorite="favorites.isFavorite(product.id)"
      :favorite-busy="favorites.busy"
      :favorite-error="favorites.failedId === product.id ? favorites.error : ''"
      @toggle-favorite="favorites.toggle(product.id)"
      @preview="previewed = product"
    />
  </div>
  <ProductQuickView
    :product="previewed"
    :stock-label="previewed ? label(previewed.id) : ''"
    :available="!!previewed && availability[previewed.id] === true"
    @close="previewed = null"
  />
</template>

<style scoped>
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 900px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .product-grid {
    gap: 10px;
  }
}
</style>
