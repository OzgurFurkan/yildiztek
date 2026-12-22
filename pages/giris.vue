<script setup lang="ts">
import { useHead } from '#imports'
import AuthTemplate from '~/components/templates/AuthTemplate.vue'

defineOptions({ name: 'LoginPage' })
useHead({ title: 'Giriş Yap | Yıldıztek' })
</script>

<template>
  <AuthTemplate />
</template>
