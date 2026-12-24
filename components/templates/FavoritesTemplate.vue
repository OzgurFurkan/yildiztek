<script setup lang="ts">
import { computed } from 'vue'
import FavoriteStatus from '~/components/organisms/FavoriteStatus.vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import { sampleProducts } from '~/data/products'
import { useFavoritesStore } from '~/stores/favorites'
import type { Product } from '~/types/catalog'

const favorites = useFavoritesStore()
const catalog = new Map(sampleProducts.map((product) => [product.id, product]))
const products = computed<Product[]>(() =>
  favorites.ids.flatMap((id) => {
    const product = catalog.get(id)
    return product ? [product] : []
  }),
)
</script>

<template>
  <main class="favorites">
    <h1>Favorilerim</h1>
    <FavoriteStatus />
    <AtomsStatusMessage v-if="favorites.loading">Favoriler yükleniyor…</AtomsStatusMessage>
    <aside v-if="favorites.canMerge && !favorites.loading && !favorites.loadFailed">
      <p>Bu cihazda misafir favorileri var. Hesabınıza eklerseniz cihazdaki misafir listesi temizlenir.</p>
      <button type="button" :disabled="favorites.busy" @click="favorites.mergeGuestFavorites()">
        Hesabıma ekle
      </button>
      <button type="button" :disabled="favorites.busy" @click="favorites.canMerge = false">
        Ayrı tut
      </button>
    </aside>
    <ProductGrid v-if="products.length" :products="products" />
    <section v-else-if="!favorites.loading && !favorites.loadFailed" class="empty">
      <i class="pi pi-heart" aria-hidden="true"></i>
      <h2>Henüz favori ürününüz yok</h2>
      <p>Ürünlerdeki kalp simgesiyle favori ekleyebilirsiniz.</p>
      <NuxtLink to="/">Alışverişe başla</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.favorites {
  width: min(100% - 32px, 980px);
  min-height: 50vh;
  margin: 32px auto 64px;
}
h1 {
  font-size: 1.65rem;
}
aside,
.empty {
  margin-block: 16px;
  padding: clamp(16px, 3vw, 28px);
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  background: var(--yildiztek-surface);
}
aside button {
  margin-right: 8px;
  padding: 8px 14px;
  border: 1px solid var(--yildiztek-control-border);
  border-radius: 8px;
  background: var(--yildiztek-surface);
  cursor: pointer;
}
.empty {
  text-align: center;
}
.empty i {
  color: var(--yildiztek-orange);
  font-size: 32px;
}
.empty h2 {
  font-size: 1rem;
}
a {
  color: var(--yildiztek-action-text);
  font-weight: 650;
}
</style>
