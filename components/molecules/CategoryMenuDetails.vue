<script setup lang="ts">
import { computed } from 'vue'
import { catalogCategories } from '~/data/categories'
import { sampleProducts } from '~/data/products'
import { formatCartPrice } from '~/utils/formatCartPrice'

const props = defineProps<{ categories: (typeof catalogCategories)[number][] }>()
const emit = defineEmits<{ select: [] }>()

const products = computed(() =>
  sampleProducts.filter((product) =>
    props.categories.some((category) => category.slug === product.categorySlug),
  ),
)
const brands = computed(() => [...new Set(products.value.map((product) => product.brand))])
const featured = computed(() =>
  [...products.value]
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, 3),
)
</script>

<template>
  <div class="menu-details">
    <section class="subcategories">
      <h3>{{ categories.length === 1 ? 'Kategori' : 'Kategoriler' }}</h3>
      <NuxtLink
        v-for="category in categories"
        :key="category.slug"
        :to="`/kategori/${category.slug}`"
        @click="emit('select')"
      >
        <i class="pi" :class="category.icon" aria-hidden="true"></i>
        {{ category.name }}
      </NuxtLink>
    </section>
    <section v-if="brands.length" class="brands">
      <h3>Markalar</h3>
      <NuxtLink
        v-for="brand in brands"
        :key="brand"
        :to="{ path: '/arama', query: { q: brand } }"
        @click="emit('select')"
      >
        {{ brand }}
      </NuxtLink>
    </section>
    <section v-if="featured.length" class="featured">
      <h3>Öne çıkan ürünler</h3>
      <NuxtLink
        v-for="product in featured"
        :key="product.id"
        :to="`/urun/${product.id}`"
        @click="emit('select')"
      >
        <span>{{ product.name }}</span>
        <strong>{{ formatCartPrice(product.price) }}</strong>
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

.featured a {
  justify-content: space-between;
  margin-top: 6px;
  background: var(--yildiztek-page);
}

.featured a:hover,
.featured a:focus-visible {
  background: var(--yildiztek-orange-soft);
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
