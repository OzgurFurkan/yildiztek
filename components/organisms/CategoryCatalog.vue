<script setup lang="ts">
import { categoryPhoto } from '~/data/category-hero-products'
import { computed, ref, watch } from 'vue'
import MobileFilterDrawer from '~/components/organisms/MobileFilterDrawer.vue'
import ProductFilterBar from '~/components/organisms/ProductFilterBar.vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import { useCatalogStore } from '~/stores/catalog'
import type { PaginatedResponse } from '~/types/api'
import type { Category, Product, ProductFilterState, ProductPriceFilter } from '~/types/catalog'

const props = defineProps<{ category: Omit<Category, 'campaignCard'> }>()

// Every category visit starts unfiltered.
const catalog = useCatalogStore()
catalog.resetFilters()
const ranges: Record<ProductPriceFilter, { minPrice?: number; maxPrice?: number }> = {
  all: {},
  'under-10000': { maxPrice: 9999.99 },
  '10000-25000': { minPrice: 10000, maxPrice: 25000 },
  'over-25000': { minPrice: 25000.01 },
}

// The unfiltered catalog also supplies every brand. Reuse that response for local pages.
const page = ref(1)
const pageSize = 8
const unfiltered = computed(() => catalog.filters.brand === 'all' && catalog.filters.price === 'all')
const query = computed(() => {
  const { brand, price, sort } = catalog.filters
  return {
    page: unfiltered.value ? 1 : page.value,
    limit: unfiltered.value ? 100 : pageSize,
    ...(brand === 'all' ? {} : { brand }),
    ...ranges[price],
    sort,
  }
})

// Refresh explicitly under one key per category so a newer filter cancels the previous request.
const { data: result, status, error, refresh } = await useApiFetch<PaginatedResponse<Product>>(
  `/categories/${encodeURIComponent(props.category.slug)}/products`,
  { query, watch: false, dedupe: 'cancel', lazy: true, retry: 0, timeout: 8000 },
)

if (import.meta.server && error.value) setResponseStatus(503)

const visibleProducts = computed(() => {
  const rows = result.value?.data ?? []
  const start = (page.value - 1) * pageSize
  return unfiltered.value ? rows.slice(start, start + pageSize) : rows
})
function selectPage(next: number) {
  page.value = next
  if (!unfiltered.value) void refresh()
}

const availableBrands = ref<string[]>([])
watch(
  result,
  (response) => {
    const { brand, price } = catalog.filters
    if (!response || brand !== 'all' || price !== 'all') return

    availableBrands.value = [...new Set(response.data.map((product) => product.brand))]
      .sort((a, b) => a.localeCompare(b, 'tr'))
  },
  { immediate: true },
)

function applyFilters(filters: ProductFilterState): void {
  const { brand, price, sort } = catalog.filters
  if (brand === filters.brand && price === filters.price && sort === filters.sort) return

  page.value = 1
  catalog.setFilters(filters)
  void refresh()
}

function resetFilters(): void {
  page.value = 1
  applyFilters({ brand: 'all', price: 'all', sort: 'featured' })
}
</script>

<template>
  <div class="category-container">
    <nav class="breadcrumbs" aria-label="İçerik yolu">
      <NuxtLink to="/">Ana Sayfa</NuxtLink>
      <AtomsBreadcrumbSeparator />
      <span>Kategoriler</span>
      <AtomsBreadcrumbSeparator />
      <span aria-current="page">{{ category.name }}</span>
    </nav>

    <header class="category-heading">
      <div class="category-copy">
        <p class="category-kicker">YILDIZTEK KATEGORİLERİ</p>
        <h1>{{ category.name }}</h1>
        <p class="category-description">{{ category.description }}</p>
      </div>
      <div class="category-photo">
        <MoleculesCampaignArtwork :photo="categoryPhoto(category.slug)" :icon="category.icon" index="" variant="category" />
      </div>
    </header>

    <section class="catalog-section" aria-labelledby="catalog-heading" :aria-busy="status === 'pending'">
      <div class="catalog-heading-row">
        <div>
          <h2 id="catalog-heading">{{ category.name }} ürünleri</h2>
          <p aria-live="polite">
            <template v-if="status === 'pending' || status === 'idle'">Ürünler yükleniyor…</template>
            <template v-else-if="result">{{ result.pagination.total }} ürün listeleniyor</template>
          </p>
        </div>
        <button class="reset-button" type="button" @click="resetFilters">
          <i class="pi pi-filter-slash" aria-hidden="true"></i>
          Filtreleri temizle
        </button>
      </div>

      <template v-if="availableBrands.length">
        <ProductFilterBar
          class="inline-filters"
          :filters="catalog.filters"
          :available-brands="availableBrands"
          @change="applyFilters"
        />
        <MobileFilterDrawer
          :filters="catalog.filters"
          :available-brands="availableBrands"
          @change="applyFilters"
          @reset="resetFilters"
        />
      </template>

      <div v-if="status === 'error'" class="empty-state" role="alert">
        <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
        <h3>Ürünler yüklenemedi</h3>
        <p>{{ error?.data ? 'Sunucu isteği tamamlayamadı.' : 'Katalog hizmetine bağlanılamadı.' }}</p>
        <button type="button" @click="refresh()">Tekrar dene</button>
      </div>
      <template v-else-if="result?.data.length">
        <ProductGrid :products="visibleProducts" />
        <MoleculesCatalogPagination v-if="status === 'success'" :page="page"
          :pages="Math.ceil(result.pagination.total / pageSize)" @select="selectPage" />
      </template>

      <div v-else-if="status === 'success'" class="empty-state" role="status">
        <i class="pi pi-search" aria-hidden="true"></i>
        <h3>Bu filtrelerle ürün bulunamadı</h3>
        <p>Farklı bir marka veya fiyat aralığı seçebilirsin.</p>
        <button type="button" @click="resetFilters">Filtreleri temizle</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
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

.category-copy {
  min-width: 0;
}

.category-photo {
  width: clamp(88px, 27vw, 260px);
  height: clamp(100px, 16vw, 174px);
  margin-left: auto;
  flex: none;
  overflow: hidden;
  border-radius: 8px;
}

.category-photo :deep(.artwork-signature) {
  display: none;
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

.empty-state {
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

.empty-state > i {
  color: #f97316;
  font-size: 27px;
}

.empty-state h3 {
  margin: 15px 0 5px;
  color: #302d2a;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  color: #817a73;
  font-size: 12px;
}

.empty-state button {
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

@media (max-width: 600px) {
  .category-heading {
    align-items: flex-start;
    gap: 12px;
    padding: 19px 16px;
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

@media (max-width: 600px) {
  .catalog-toolbar.inline-filters {
    display: none;
  }
}
</style>