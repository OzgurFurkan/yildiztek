<script setup lang="ts">
import { formatCartPrice } from '~/utils/formatCartPrice'
defineProps<{ amount: number; previous?: boolean }>()
</script>
<template>
  <del v-if="previous">{{ formatCartPrice(amount) }}</del><span v-else>{{
    formatCartPrice(amount)
  }}</span>
</template>
