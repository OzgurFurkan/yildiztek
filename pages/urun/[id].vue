<script setup lang="ts">
import { computed } from 'vue'
import ProductDetailTemplate from '~/components/templates/ProductDetailTemplate.vue'
import { sampleProducts } from '~/data/products'

definePageMeta({
  validate: (route) => {
    const routeId = route.params.id
    const id = Array.isArray(routeId) ? routeId[0] : routeId

    return typeof id === 'string' && sampleProducts.some((product) => product.id === id)
  },
})

const route = useRoute()

const productId = computed(() => {
  const routeId = route.params.id
  return Array.isArray(routeId) ? routeId[0] ?? '' : routeId
})

const product = computed(() => sampleProducts.find((item) => item.id === productId.value))
</script>

<template>
  <ProductDetailTemplate v-if="product" :product="product" />
</template>