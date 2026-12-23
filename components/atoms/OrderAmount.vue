<script setup lang="ts">
defineProps<{ kurus: number }>()
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
</script>
<template>
  <span>{{ money.format(kurus / 100) }}</span>
</template>
