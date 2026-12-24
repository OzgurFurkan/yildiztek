<script setup lang="ts">
import { computed } from 'vue'
import ProductGrid from '~/components/organisms/ProductGrid.vue'
import type { ApiResponse } from '~/types/api'
import type { Product } from '~/types/catalog'

const props = defineProps<{ product: Product; excludedIds: string[] }>()

// Not awaited: the product itself never waits for this section.
const { data, status, refresh } = useApiFetch<ApiResponse<Product[]>>(
  '/products/' + encodeURIComponent(props.product.id) + '/related',
  { lazy: true, retry: 0, timeout: 8000 },
)

// Same brand first, then the closest price. Variants are already offered above.
const similar = computed(() =>
  (data.value?.data ?? [])
    .filter((item) => !props.excludedIds.includes(item.id))
    .sort(
      (a, b) =>
        Number(b.brand === props.product.brand) - Number(a.brand === props.product.brand) ||
        Math.abs(a.price - props.product.price) - Math.abs(b.price - props.product.price),
    )
    .slice(0, 6),
)
</script>

<template>
  <section class="similar" aria-labelledby="similar-heading">
    <h2 id="similar-heading">Benzer ürünler</h2>
    <p v-if="status === 'pending' || status === 'idle'" role="status">Benzer ürünler yükleniyor…</p>
    <div v-else-if="status === 'error'" role="alert">
      <p>Benzer ürünler yüklenemedi.</p>
      <AtomsRetryButton @click="refresh()" />
    </div>
    <ProductGrid v-else-if="similar.length" :products="similar" />
    <p v-else role="status">Bu ürüne benzer başka ürün bulunamadı.</p>
  </section>
</template>

<style scoped>
.similar {
  margin-top: 32px;
}

h2 {
  margin: 0 0 16px;
  font-size: 1.35rem;
  color: var(--yildiztek-charcoal);
}
</style>
