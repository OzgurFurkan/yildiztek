<script setup lang="ts">
const visible = defineModel<boolean>({ required: true })
defineProps<{ label: string; id: string }>()
</script>
<template>
  <button
    :aria-pressed="visible"
    type="button"
    :aria-label="label + (visible ? ' alanını gizle' : ' alanını göster')"
    :aria-controls="id"
    @click="visible = !visible"
  >
    <i :class="visible ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true" />
  </button>
</template>
<style scoped>
button {
  position: absolute;
  right: 2px;
  top: 2px;
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  color: var(--yildiztek-nav-text);
  cursor: pointer;
}
</style>
