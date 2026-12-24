<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { navigateTo, useHead } from '#imports'
import AddressesTemplate from '~/components/templates/AddressesTemplate.vue'
import { useAuthStore } from '~/stores/auth'
definePageMeta({ layout: 'account', middleware: 'auth' })
defineOptions({ name: 'AddressesPage' })
useHead({ title: 'Adreslerim | Yıldıztek' })
const auth = useAuthStore()
const mounted = ref(false)
// Render private addresses only after browser session restoration.
onMounted(() => {
  mounted.value = true
  watch(
    () => (auth.isInitialized ? (auth.user?.uid ?? null) : undefined),
    (uid, previous) => {
      if (uid === null) return navigateTo(previous ? '/' : '/giris', { replace: true })
    },
    { immediate: true },
  )
})
</script>
<template>
  <AddressesTemplate
    v-if="mounted && auth.isInitialized && auth.user"
    :key="auth.user.uid"
    :uid="auth.user.uid"
  />
  <main v-else role="status">Oturum kontrol ediliyor…</main>
</template>
