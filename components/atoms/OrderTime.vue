<script setup lang="ts">
const props = defineProps<{ value: string; precise?: boolean }>()
const formatter = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: props.precise ? 'medium' : 'long',
  timeStyle: props.precise ? 'medium' : 'short',
  timeZone: 'Europe/Istanbul',
})
</script>
<template>
  <time :datetime="value">{{ formatter.format(new Date(value)) }}</time>
</template>
