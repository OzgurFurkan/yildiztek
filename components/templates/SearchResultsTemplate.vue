<script setup lang="ts">
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import type { Product } from '~/types/catalog'

defineProps<{
  query: string
  products: Product[]
}>()
</script>

<template>
  <main class="search-results">
    <header aria-live="polite" aria-atomic="true">
      <h1>{{ query ? `“${query}” için arama sonuçları` : 'Ürün ara' }}</h1>
      <p v-if="query">{{ products.length }} ürün bulundu</p>
    </header>

    <ProductGrid v-if="products.length" :products="products" />
    <section v-else class="empty-state">
      <i class="pi pi-search" aria-hidden="true"></i>
      <h2>{{ query ? 'Aramanla eşleşen ürün bulunamadı' : 'Ne arıyorsun?' }}</h2>
      <p>{{ query ? 'Yazımı kontrol et veya farklı bir ürün adı ya da marka dene.' : 'Arama alanına bir ürün adı veya marka yaz.' }}</p>
    </section>
  </main>
</template>

<style scoped>
.search-results {
  max-width: 1288px;
  min-height: calc(100vh - 180px);
  margin-inline: auto;
  padding: 27px 24px 70px;
}

header {
  margin-bottom: 20px;
  overflow-wrap: anywhere;
}

h1 {
  margin: 0;
  color: var(--yildiztek-charcoal);
  font-size: 26px;
}

p {
  margin: 6px 0 0;
  color: #625c56;
  font-size: 14px;
}

.empty-state {
  display: grid;
  min-height: 280px;
  place-content: center;
  padding: 30px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 8px;
  background: var(--yildiztek-surface);
  text-align: center;
}

.empty-state i {
  color: var(--yildiztek-orange);
  font-size: 27px;
}

h2 {
  margin: 15px 0 0;
  font-size: 18px;
}

@media (max-width: 760px) {
  .search-results {
    padding: 20px 14px 45px;
  }

  h1 {
    font-size: 21px;
  }
}
</style>
