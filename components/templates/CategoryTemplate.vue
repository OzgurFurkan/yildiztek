<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ProductFilterBar from '~/components/organisms/ProductFilterBar.vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import { catalogCategories } from '~/data/categories'
import { sampleProducts } from '~/data/products'
import type { ProductFilterState, ProductPriceFilter, ProductSortOrder } from '~/types/catalog'

const props = defineProps<{
  slug: string
}>()

const selectedBrand = ref('all')
const selectedPrice = ref<ProductPriceFilter>('all')
const sortOrder = ref<ProductSortOrder>('featured')

const filterState = computed<ProductFilterState>(() => ({
  brand: selectedBrand.value,
  price: selectedPrice.value,
  sort: sortOrder.value,
}))

const category = computed(() =>
  catalogCategories.find((item) => item.slug === props.slug),
)

const categoryProducts = computed(() =>
  sampleProducts.filter((product) => product.categorySlug === category.value?.slug),
)

const availableBrands = computed(() =>
  [...new Set(categoryProducts.value.map((product) => product.brand))].sort((a, b) =>
    a.localeCompare(b, 'tr'),
  ),
)

const filteredProducts = computed(() => {
  const filtered = categoryProducts.value.filter((product) => {
    const matchesBrand = selectedBrand.value === 'all' || product.brand === selectedBrand.value
    const matchesPrice =
      selectedPrice.value === 'all' ||
      (selectedPrice.value === 'under-10000' && product.price < 10000) ||
      (selectedPrice.value === '10000-25000' && product.price >= 10000 && product.price <= 25000) ||
      (selectedPrice.value === 'over-25000' && product.price > 25000)

    return matchesBrand && matchesPrice
  })

  if (sortOrder.value === 'price-ascending') return [...filtered].sort((a, b) => a.price - b.price)
  if (sortOrder.value === 'price-descending') return [...filtered].sort((a, b) => b.price - a.price)
  if (sortOrder.value === 'rating') return [...filtered].sort((a, b) => b.rating - a.rating)

  return filtered
})

function resetFilters(): void {
  selectedBrand.value = 'all'
  selectedPrice.value = 'all'
  sortOrder.value = 'featured'
}

function applyFilters(filters: ProductFilterState): void {
  selectedBrand.value = filters.brand
  selectedPrice.value = filters.price
  sortOrder.value = filters.sort
}

watch(() => props.slug, resetFilters)
</script>

<template>
  <main class="category-page">
    <div v-if="category" class="category-container">
      <nav class="breadcrumbs" aria-label="İçerik yolu">
        <NuxtLink to="/">Ana Sayfa</NuxtLink>
        <i class="pi pi-angle-right" aria-hidden="true"></i>
        <span>Kategoriler</span>
        <i class="pi pi-angle-right" aria-hidden="true"></i>
        <span aria-current="page">{{ category.name }}</span>
      </nav>

      <header class="category-heading">
        <div class="category-icon"><i class="pi" :class="category.icon" aria-hidden="true"></i></div>
        <div>
          <p class="category-kicker">YILDIZTEK KATEGORİLERİ</p>
          <h1>{{ category.name }}</h1>
          <p class="category-description">{{ category.description }}</p>
        </div>
      </header>

      <section class="catalog-section" aria-labelledby="catalog-heading">
        <div class="catalog-heading-row">
          <div>
            <h2 id="catalog-heading">{{ category.name }} ürünleri</h2>
            <p aria-live="polite">{{ filteredProducts.length }} ürün listeleniyor</p>
          </div>
          <button class="reset-button" type="button" @click="resetFilters">
            <i class="pi pi-filter-slash" aria-hidden="true"></i>
            Filtreleri temizle
          </button>
        </div>

        <ProductFilterBar
          :filters="filterState"
          :available-brands="availableBrands"
          @change="applyFilters"
        />

        <ProductGrid v-if="filteredProducts.length" :products="filteredProducts" />

        <div v-else class="empty-state" role="status">
          <i class="pi pi-search" aria-hidden="true"></i>
          <h3>Bu filtrelerle ürün bulunamadı</h3>
          <p>Farklı bir marka veya fiyat aralığı seçebilirsin.</p>
          <button type="button" @click="resetFilters">Filtreleri temizle</button>
        </div>
      </section>
    </div>

    <div v-else class="category-not-found" role="status">
      <i class="pi pi-map-marker" aria-hidden="true"></i>
      <h1>Kategori bulunamadı</h1>
      <p>Aradığın kategori mevcut değil veya bağlantı değişmiş olabilir.</p>
      <NuxtLink to="/">Ana sayfaya dön</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.category-page {
  min-height: calc(100vh - 180px);
  padding: 27px 24px 70px;
  color: #2d2a27;
  background: #faf9f7;
}

.category-container {
  width: min(100%, 1240px);
  margin-inline: auto;
}

.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  margin-bottom: 27px;
  color: #89827b;
  font-size: 11px;
}

.breadcrumbs a {
  color: #6b625a;
  text-decoration: none;
}

.breadcrumbs a:hover {
  color: #e9680d;
}

.breadcrumbs i {
  color: #bbb3ab;
  font-size: 9px;
}

.breadcrumbs [aria-current='page'] {
  color: #39332e;
  font-weight: 650;
}

.category-heading {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 27px 30px;
  border: 1px solid #eee8e2;
  border-radius: 8px;
  background: linear-gradient(110deg, #fff 0%, #fff8f2 100%);
}

.category-icon {
  display: grid;
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 15px;
  color: #e9680d;
  background: #fff0e4;
}

.category-icon i {
  font-size: 24px;
}

.category-kicker {
  margin: 0 0 5px;
  color: #95877c;
  font-size: 10px;
  font-weight: 750;
}

.category-heading h1 {
  margin: 0;
  color: #292725;
  font-size: 30px;
  font-weight: 740;
  line-height: 1.2;
}

.category-description {
  margin: 7px 0 0;
  color: #706963;
  font-size: 13px;
}

.catalog-section {
  margin-top: 37px;
}

.catalog-heading-row {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 17px;
}

.catalog-heading-row h2 {
  margin: 0;
  color: #302d2a;
  font-size: 20px;
  font-weight: 710;
}

.catalog-heading-row p {
  margin: 5px 0 0;
  color: #817a73;
  font-size: 11px;
}

.reset-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 0;
  border: 0;
  color: #a64e12;
  background: transparent;
  font-size: 11px;
  font-weight: 650;
  cursor: pointer;
}

.reset-button:hover {
  color: #e9680d;
}

.empty-state,
.category-not-found {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  border: 1px solid #eae5df;
  border-radius: 8px;
  background: #fff;
  text-align: center;
}

.empty-state > i,
.category-not-found > i {
  color: #f97316;
  font-size: 27px;
}

.empty-state h3,
.category-not-found h1 {
  margin: 15px 0 5px;
  color: #302d2a;
  font-size: 18px;
}

.empty-state p,
.category-not-found p {
  margin: 0;
  color: #817a73;
  font-size: 12px;
}

.empty-state button,
.category-not-found a {
  margin-top: 16px;
  padding: 9px 13px;
  border: 0;
  border-radius: 4px;
  color: #fff;
  background: #f97316;
  font-size: 11px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.category-not-found {
  width: min(100%, 600px);
  min-height: 360px;
  margin: 45px auto;
}

@media (max-width: 600px) {
  .category-page {
    padding: 20px 14px 45px;
  }

  .category-heading {
    align-items: flex-start;
    gap: 12px;
    padding: 19px 16px;
  }

  .category-icon {
    width: 44px;
    height: 44px;
    border-radius: 11px;
  }

  .category-icon i {
    font-size: 19px;
  }

  .category-description {
    font-size: 11px;
    line-height: 1.5;
  }

  .catalog-section {
    margin-top: 28px;
  }

  .catalog-heading-row h2 {
    font-size: 17px;
  }

  .reset-button {
    font-size: 10px;
  }
}
</style>