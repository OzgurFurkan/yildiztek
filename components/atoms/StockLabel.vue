<script setup lang="ts">
defineProps<{ label: string; compact?: boolean }>()
</script>
<template>
  <small v-if="compact">{{ label }}</small>
  <p v-else role="status">{{ label }}</p>
</template>
