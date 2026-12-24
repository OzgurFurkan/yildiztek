<script setup lang="ts">
import CartContents from '~/components/organisms/CartContents.vue'

definePageMeta({ layout: 'checkout' })
useHead({ title: 'Sepetim | Yıldıztek' })
</script>

<template>
  <CartContents />
</template>
