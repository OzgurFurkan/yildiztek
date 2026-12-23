<script setup lang="ts">
import AuthTemplate from '~/components/templates/AuthTemplate.vue'

definePageMeta({ middleware: 'guest' })
defineOptions({ name: 'RegisterPage' })
usePageSeo('Kayıt Ol', 'Yıldıztek hesabı oluştur, sepetini kaydet ve siparişlerini takip et.')
</script>

<template>
  <AuthTemplate register />
</template>
