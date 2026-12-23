<script setup lang="ts">
import ProductCard from '~/components/molecules/ProductCard.vue'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  products: Product[]
}>()
const { label } = useAvailability(() => props.products.map(p => p.id))
</script>

<template>
  <div class="product-grid">
    <ProductCard v-for="product in products" :key="product.id" :product="product" :stock-label="label(product.id)" />
  </div>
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