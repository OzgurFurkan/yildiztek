<script setup lang="ts">
defineProps<{ count: number }>()
</script>
<template>
  <span class="cart-count" aria-live="polite" aria-atomic="true">{{ count }}</span>
</template>
<style scoped>
.cart-count {
  position: absolute;
  top: -8px;
  right: -11px;
  display: grid;
  min-width: 17px;
  height: 17px;
  place-items: center;
  border: 2px solid var(--yildiztek-surface);
  border-radius: 999px;
  color: var(--yildiztek-surface);
  background: var(--yildiztek-orange);
  font-size: 9px;
  font-weight: 700;
}
</style>
