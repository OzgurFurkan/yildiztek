<script setup lang="ts">
import { computed } from 'vue'
import SearchResultsTemplate from '~/components/templates/SearchResultsTemplate.vue'
import brandData from '~/server-api/data/brands.json'
import { sampleProducts } from '~/data/products'

const route = useRoute()
const query = computed(() => {
  const value = route.query.q
  return typeof value === 'string' ? value.trim() : ''
})

function normalize(value: string): string {
  return value.normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i')
}

const results = computed(() => {
  const term = normalize(query.value)
  if (!term) return []

  const selectedBrand = brandData.find((brand) => brand.slug === route.query.brand)
  return sampleProducts.filter(({ name, brand }) =>
    (!selectedBrand || selectedBrand.name === brand) &&
    (normalize(name).includes(term) || normalize(brand).includes(term)),
  )
})

useHead({ title: 'Arama sonuçları | Yıldıztek' })
</script>

<template>
  <SearchResultsTemplate :query="query" :products="results" />
</template>
