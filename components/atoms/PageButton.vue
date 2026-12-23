<script setup lang="ts">
defineProps<{ active?: boolean; label: string }>()
</script>
<template>
  <button
    type="button"
    :aria-label="label"
    :aria-current="active ? 'page' : undefined"
    :disabled="active"
  >
    <slot />
  </button>
</template>
<style scoped>
button {
  min-width: 40px;
  min-height: 40px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 7px;
  background: white;
  color: var(--yildiztek-charcoal);
  cursor: pointer;
}
button:hover,
button[aria-current] {
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange-soft);
  color: #8a3900;
}
button:disabled {
  cursor: default;
}
</style>
