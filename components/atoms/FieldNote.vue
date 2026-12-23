<script setup lang="ts">
defineProps<{ id: string; error: string; hint?: string }>()
</script>
<template>
  <small v-if="error || hint" :id="id + '-note'" :class="{ invalid: error }">{{
    error || hint
  }}</small>
</template>
<style scoped>
small {
  color: #625b55;
}
.invalid {
  color: #ae2525;
}
</style>
