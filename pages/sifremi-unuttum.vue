<script setup lang="ts">
import AuthTemplate from '~/components/templates/AuthTemplate.vue'

definePageMeta({ layout: 'auth', middleware: 'guest' })
defineOptions({ name: 'PasswordResetPage' })
usePageSeo('Şifremi Unuttum', 'Yıldıztek hesabın için şifre sıfırlama bağlantısı iste.')
</script>

<template>
  <AuthTemplate reset />
</template>
