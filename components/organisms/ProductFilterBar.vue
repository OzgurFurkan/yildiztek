<script setup lang="ts">
import type { ProductFilterState, ProductPriceFilter, ProductSortOrder } from '~/types/catalog'

const props = defineProps<{
  availableBrands: string[]
  filters: ProductFilterState
}>()

const emit = defineEmits<{
  change: [filters: ProductFilterState]
}>()

function updateBrand(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return

  emit('change', { ...props.filters, brand: target.value })
}

function updatePrice(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return

  emit('change', { ...props.filters, price: target.value as ProductPriceFilter })
}

function updateSort(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return

  emit('change', { ...props.filters, sort: target.value as ProductSortOrder })
}
</script>

<template>
  <div class="catalog-toolbar" aria-label="Ürün filtreleri ve sıralama">
    <label class="filter-control">
      <span>Marka</span>
      <select :value="filters.brand" aria-label="Markaya göre filtrele" @change="updateBrand">
        <option value="all">Tüm markalar</option>
        <option v-for="brand in availableBrands" :key="brand" :value="brand">{{ brand }}</option>
      </select>
    </label>

    <label class="filter-control">
      <span>Fiyat aralığı</span>
      <select :value="filters.price" aria-label="Fiyata göre filtrele" @change="updatePrice">
        <option value="all">Tüm fiyatlar</option>
        <option value="under-10000">10.000 TL altı</option>
        <option value="10000-25000">10.000 - 25.000 TL</option>
        <option value="over-25000">25.000 TL üzeri</option>
      </select>
    </label>

    <label class="filter-control sort-control">
      <span>Sırala</span>
      <select :value="filters.sort" aria-label="Ürünleri sırala" @change="updateSort">
        <option value="featured">Önerilen sıralama</option>
        <option value="price-ascending">Fiyat: artan</option>
        <option value="price-descending">Fiyat: azalan</option>
        <option value="rating">En yüksek puan</option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.catalog-toolbar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
  padding: 14px;
  border: 1px solid #eae5df;
  border-radius: 7px;
  background: #fff;
}

.filter-control {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
  color: #746d66;
  font-size: 10px;
  font-weight: 650;
}

.filter-control select {
  width: 100%;
  min-height: 39px;
  padding: 0 32px 0 11px;
  border: 1px solid #e3ded8;
  border-radius: 5px;
  color: #38332f;
  background: #fff;
  font: inherit;
  font-size: 12px;
}

.filter-control select:focus-visible {
  outline: 2px solid rgb(249 115 22 / 45%);
  outline-offset: 1px;
}

@media (max-width: 600px) {
  .catalog-toolbar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    padding: 10px;
  }

  .sort-control {
    grid-column: 1 / -1;
  }
}
</style>