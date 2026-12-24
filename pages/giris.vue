<script setup lang="ts">
import AuthTemplate from '~/components/templates/AuthTemplate.vue'

definePageMeta({ layout: 'auth', middleware: 'guest' })
defineOptions({ name: 'LoginPage' })
usePageSeo('Giriş Yap', 'Siparişlerine, adreslerine ve sepetine erişmek için Yıldıztek hesabına giriş yap.')
</script>

<template>
  <AuthTemplate />
</template>
