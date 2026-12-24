<script setup lang="ts">
import Button from 'primevue/button'
import { useCartStore } from '~/stores/cart'

const cart = useCartStore()
</script>

<template>
  <p v-if="cart.loading || cart.saving" role="status">
    {{ cart.loading ? 'Sepet yükleniyor…' : 'Sepet kaydediliyor…' }}
  </p>
  <div v-if="cart.error" role="alert">
    {{ cart.error }}
    <Button
      v-if="cart.loadFailed"
      label="Yeniden dene"
      type="button"
      severity="secondary"
      @click="cart.connect()"
    />
  </div>
</template>

<style scoped>
[role='alert'] {
  margin-block: 12px;
  color: #902020;
}
</style>
