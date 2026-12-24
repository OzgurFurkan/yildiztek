<script setup lang="ts">
import Button from 'primevue/button'
import { useFavoritesStore } from '~/stores/favorites'

const favorites = useFavoritesStore()
</script>

<template>
  <div v-if="favorites.error" role="alert">
    {{ favorites.error }}
    <Button
      v-if="favorites.loadFailed"
      label="Yeniden dene"
      type="button"
      severity="secondary"
      @click="favorites.connect()"
    />
  </div>
</template>

<style scoped>
[role='alert'] {
  margin-block: 12px;
  color: #902020;
}
</style>
