<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue'
import { navigateTo, useHead } from '#imports'
import CheckoutTemplate from '~/components/templates/CheckoutTemplate.vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'checkout', middleware: 'auth' })
defineOptions({ name: 'CheckoutPage' })
useHead({ title: 'Siparişi tamamla | Yıldıztek' })
const auth = useAuthStore()
const mounted = ref(false)

// Firebase restores the account after hydration. Never render a private cart on the server.
onMounted(() => {
  mounted.value = true
  watchEffect(() => {
    if (auth.isInitialized && !auth.user) void navigateTo('/giris?devam=sepet', { replace: true })
  })
})
</script>

<template>
  <CheckoutTemplate
    v-if="mounted && auth.isInitialized && auth.user"
    :key="auth.user.uid"
    :uid="auth.user.uid"
  />
  <main v-else role="status">Oturum kontrol ediliyor…</main>
</template>
