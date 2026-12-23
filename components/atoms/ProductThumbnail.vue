<script setup lang="ts">
import type { ProductImage } from '~/types/catalog'

const props = defineProps<{ images: ProductImage[] }>()
const failed = ref<string[]>([])
const photo = computed(() => props.images?.find((item) => !failed.value.includes(item.thumbnail)))
</script>

<template>
  <img
    v-if="photo"
    :key="photo.thumbnail"
    class="catalog-photo"
    :src="photo.thumbnail"
    :alt="photo.alt"
    :width="photo.width"
    :height="photo.height"
    loading="lazy"
    decoding="async"
    @error="failed.push(photo.thumbnail)"
  />
  <slot v-else />
</template>

<style scoped>
.catalog-photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: white;
}
</style>
