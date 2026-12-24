<script setup lang="ts">
import { formatCartPrice } from '~/utils/formatCartPrice'
import type { ProductVariants } from '~/types/catalog'

defineProps<{ variants: ProductVariants; currentId: string }>()
</script>

<template>
  <nav class="variants" :aria-label="variants.label">
    <p>{{ variants.label }}</p>
    <NuxtLink
      v-for="option in variants.options"
      :key="option.id"
      :to="`/urun/${option.id}`"
      :class="{ selected: option.id === currentId }"
      :aria-current="option.id === currentId ? 'true' : undefined"
    >
      <strong>{{ option.label }}</strong>
      <span>{{ formatCartPrice(option.price) }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.variants {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}

p {
  width: 100%;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 700;
}

a {
  display: flex;
  min-width: 108px;
  flex-direction: column;
  gap: 2px;
  padding: 9px 12px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 9px;
  color: var(--yildiztek-charcoal);
  text-decoration: none;
  font-size: 0.8125rem;
}

a.selected {
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange-soft);
}
</style>
