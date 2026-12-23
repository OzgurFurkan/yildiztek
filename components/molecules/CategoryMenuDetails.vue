<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CatalogCategory, CategorySlug, Product } from '~/types/catalog'
import type { useMenuCatalog } from '~/composables/useMenuCatalog'
import { formatCartPrice } from '~/utils/formatCartPrice'

const props = defineProps<{
  categories: CatalogCategory[]
  catalog: ReturnType<typeof useMenuCatalog>['catalog']['value']
}>()
const emit = defineEmits<{ select: []; retry: [] }>()

const selectedSlug = ref(props.categories[0]?.slug)
const products = computed(() =>
  props.catalog.products.filter((product) => product.categorySlug === selectedSlug.value),
)

function previewCategory(event: PointerEvent, slug: CategorySlug): void {
  if (event.pointerType === 'mouse') selectedSlug.value = slug
}

function modelName({ name, brand }: Product): string {
  return name.startsWith(brand + ' ') ? name.slice(brand.length + 1) : name
}

function brandKey(name: string): string {
  return name.trim().normalize('NFC').toLowerCase()
}

const brands = computed(() => {
  const names = new Map<string, string>()
  for (const { brand } of products.value) {
    const key = brandKey(brand)
    if (key && !names.has(key)) names.set(key, brand.trim())
  }

  return Array.from(names, ([key, name]) => {
    const registered = props.catalog.brands.find((brand) => brandKey(brand.name) === key)
    return {
      key,
      name: registered?.name ?? name,
      to: {
        path: '/arama',
        query: { q: registered?.name ?? name, brand: registered?.slug, category: selectedSlug.value },
      },
    }
  }).sort((a, b) => a.name.localeCompare(b.name, 'tr'))
})

const featured = computed(() =>
  [...products.value]
    .sort((a, b) => b.rating - a.rating || (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    .slice(0, 3),
)
</script>

<template>
  <div class="menu-details">
    <section class="subcategories">
      <h3>{{ categories.length === 1 ? 'Kategori' : 'Kategoriler' }}</h3>
      <div
        v-for="category in categories"
        :key="category.slug"
        class="category-option"
        :class="{ selected: categories.length > 1 && selectedSlug === category.slug }"
        @pointerenter="previewCategory($event, category.slug)"
      >
        <NuxtLink
          :to="`/kategori/${category.slug}`"
          @focus="selectedSlug = category.slug"
          @click="emit('select')"
        >
          <i class="pi" :class="category.icon" aria-hidden="true"></i>
          {{ category.name }}
        </NuxtLink>
        <button
          v-if="categories.length > 1"
          type="button"
          :aria-label="`${category.name} markalarını ve ürünlerini göster`"
          :aria-pressed="selectedSlug === category.slug"
          @click="selectedSlug = category.slug"
        >
          <i class="pi pi-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </section>
    <p v-if="catalog.pending" role="status">Menü yükleniyor…</p>
    <div v-else-if="catalog.failed" role="alert">
      Menü bilgileri yüklenemedi.
      <button type="button" @click="emit('retry')">Tekrar dene</button>
    </div>
    <p v-else-if="!products.length" role="status">Bu kategoride ürün bulunamadı.</p>
    <section v-else-if="brands.length" class="brands">
      <h3>Markalar</h3>
      <NuxtLink
        v-for="brand in brands"
        :key="brand.key"
        :to="brand.to"
        @click="emit('select')"
      >
        {{ brand.name }}
      </NuxtLink>
    </section>
    <section v-if="!catalog.pending && featured.length" class="featured">
      <h3>Öne çıkan ürünler</h3>
      <NuxtLink
        v-for="product in featured"
        :key="product.id"
        :to="`/urun/${product.id}`"
        @click="emit('select')"
      >
        <span>
          <b>{{ product.brand }}</b>
          {{ modelName(product) }}
        </span>
        <strong>
          {{ formatCartPrice(product.price) }}
          <small>{{ product.badge }}</small>
        </strong>
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.menu-details {
  display: grid;
  grid-template-columns: 1fr 0.8fr 1.6fr;
  align-content: start;
  gap: 24px;
  padding: 26px;
  background: var(--yildiztek-surface);
  color: var(--yildiztek-nav-text);
}

h3 {
  margin: 0 0 10px;
  padding: 0 10px 10px;
  border-bottom: 1px solid var(--yildiztek-border);
  color: var(--yildiztek-charcoal);
  font-size: 15px;
}

a {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  padding: 9px 10px;
  border-radius: 7px;
  color: inherit;
  font-size: 14px;
  text-decoration: none;
}

a:hover,
a:focus-visible {
  background: var(--yildiztek-orange-soft);
  color: var(--yildiztek-charcoal);
}

i {
  color: var(--yildiztek-orange-deep);
}

.category-option {
  display: flex;
  border-radius: 7px;
}

.category-option.selected {
  background: var(--yildiztek-orange-soft);
}

.category-option a {
  flex: 1;
}

.category-option button {
  display: none;
  width: 44px;
  min-height: 44px;
  border: 0;
  background: transparent;
  cursor: pointer;
}

@media (max-width: 960px), (hover: none), (pointer: coarse) {
  .category-option button {
    display: block;
  }
}

.featured a {
  justify-content: space-between;
  margin-top: 6px;
  background: var(--yildiztek-page);
}

.featured a:hover,
.featured a:focus-visible {
  background: var(--yildiztek-orange-soft);
}

small {
  display: block;
  font-weight: 400;
}

strong {
  white-space: nowrap;
  color: var(--yildiztek-charcoal);
}

.panel-detail {
  grid-template-columns: 1fr;
}

.panel-detail .brands a {
  display: inline-flex;
}

@media (max-width: 760px) {
  .menu-details {
    grid-template-columns: 1fr;
    padding: 16px;
    gap: 16px;
  }

  .brands a {
    display: inline-flex;
  }

  .panel-detail {
    padding: 14px 6px;
    border-left: 3px solid var(--yildiztek-orange);
  }

  .featured a {
    flex-wrap: wrap;
  }
}
</style>
