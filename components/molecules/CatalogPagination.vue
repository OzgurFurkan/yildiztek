<script setup lang="ts">
defineProps<{ page: number; pages: number }>()
defineEmits<{ select: [page: number] }>()
</script>
<template>
  <nav v-if="pages > 1" aria-label="Ürün sayfaları">
    <AtomsPageButton v-if="page > 1" label="Önceki sayfa" @click="$emit('select', page - 1)"
      >‹</AtomsPageButton
    >
    <AtomsPageButton
      v-for="n in pages"
      :key="n"
      :active="page === n"
      :label="n + '. sayfa'"
      @click="$emit('select', n)"
      >{{ n }}</AtomsPageButton
    >
    <AtomsPageButton v-if="page < pages" label="Sonraki sayfa" @click="$emit('select', page + 1)"
      >›</AtomsPageButton
    >
  </nav>
</template>
<style scoped>
nav {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin: 26px 0;
}
</style>
