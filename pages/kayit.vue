<script setup lang="ts">
import { useHead } from '#imports'
import AuthTemplate from '~/components/templates/AuthTemplate.vue'

defineOptions({ name: 'RegisterPage' })
useHead({ title: 'Kayıt Ol | Yıldıztek' })
</script>

<template>
  <AuthTemplate register />
</template>
