<script setup lang="ts">
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import type { Pagination } from '~/types/api'
import type { Product } from '~/types/catalog'

defineProps<{
  query: string
  products: Product[]
  total: number
  pagination?: Pagination
  status: 'idle' | 'pending' | 'success' | 'error'
}>()

defineEmits<{ retry: []; select: [page: number] }>()
</script>

<template>
  <main class="search-results">
    <header aria-live="polite" aria-atomic="true">
      <h1>{{ query ? `“${query}” için arama sonuçları` : 'Ürün ara' }}</h1>
      <p v-if="query && status === 'pending'" role="status">Ürünler aranıyor…</p>
      <p v-else-if="query && status === 'success'">{{ total }} ürün bulundu</p>
    </header>

    <section v-if="query && status === 'error'" class="empty-state" role="alert">
      <h2>Arama sonuçları yüklenemedi</h2>
      <p>Katalog hizmetine şu anda ulaşılamıyor.</p>
      <AtomsRetryButton @click="$emit('retry')" />
    </section>
    <ProductGrid v-else-if="query && status === 'success' && products.length" :products="products" />
    <section v-else-if="!query || status === 'success'" class="empty-state">
      <i class="pi pi-search" aria-hidden="true"></i>
      <h2>{{ query ? 'Aramanla eşleşen ürün bulunamadı' : 'Ne arıyorsun?' }}</h2>
      <p>{{ query ? 'Yazımı kontrol et veya farklı bir ürün adı ya da marka dene.' : 'Arama alanına bir ürün adı veya marka yaz.' }}</p>
    </section>
    <MoleculesCatalogPagination
      v-if="query && status === 'success' && pagination"
      :page="pagination.page" :pages="pagination.totalPages" @select="$emit('select', $event)"
    />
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

.empty-state button {
  margin: 16px auto 0;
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
