<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'
import ProductFilterBar from '~/components/organisms/ProductFilterBar.vue'
import type { ProductFilterState } from '~/types/catalog'

defineProps<{ availableBrands: string[]; filters: ProductFilterState }>()
const emit = defineEmits<{ change: [filters: ProductFilterState]; reset: [] }>()
const open = ref(false)
</script>

<template>
  <div class="mobile-filters">
    <Button
      type="button"
      icon="pi pi-sliders-h"
      label="Filtrele ve sırala"
      severity="secondary"
      outlined
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open = true"
    />
    <Drawer v-model:visible="open" position="bottom" header="Filtrele ve sırala" :style="{ height: 'auto', maxHeight: '85vh' }">
      <ProductFilterBar
        class="stacked"
        :available-brands="availableBrands"
        :filters="filters"
        @change="emit('change', $event)"
      />
      <template #footer>
        <div class="filter-actions">
          <Button type="button" label="Temizle" severity="secondary" @click="emit('reset')" />
          <Button type="button" label="Sonuçları göster" @click="open = false" />
        </div>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
/* Shown instead of the inline toolbar on phones; CSS only, so SSR markup stays the same. */
.mobile-filters {
  display: none;
  margin-bottom: 18px;
}

.mobile-filters > button {
  width: 100%;
}

.catalog-toolbar.stacked {
  grid-template-columns: minmax(0, 1fr);
  margin: 0;
}

.filter-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.filter-actions > button:last-child {
  border-color: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
}

@media (max-width: 600px) {
  .mobile-filters {
    display: block;
  }
}
</style>
