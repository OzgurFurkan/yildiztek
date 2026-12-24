<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { navigateTo, useHead } from '#imports'
import FavoritesTemplate from '~/components/templates/FavoritesTemplate.vue'
import { useAuthStore } from '~/stores/auth'

// Like the order pages, a custom path avoids nesting the page under hesabim.vue.
definePageMeta({ layout: 'account', middleware: 'auth', path: '/hesabim/favoriler' })
defineOptions({ name: 'FavoritesPage' })
useHead({ title: 'Favorilerim | Yıldıztek' })
const auth = useAuthStore()
const mounted = ref(false)
// Render private favorites only after browser session restoration.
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
  <FavoritesTemplate v-if="mounted && auth.isInitialized && auth.user" :key="auth.user.uid" />
  <main v-else role="status">Oturum kontrol ediliyor…</main>
</template>
