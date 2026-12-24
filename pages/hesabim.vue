<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { navigateTo, useHead } from '#imports'
import AccountTemplate from '~/components/templates/AccountTemplate.vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'account', middleware: 'auth' })
defineOptions({ name: 'AccountPage' })
useHead({ title: 'Hesabım | Yıldıztek' })
const auth = useAuthStore()
const mounted = ref(false)

// Firebase restores the session in the browser. Keep the SSR shell free of profile data.
onMounted(() => {
  mounted.value = true
  watch(
    () => (auth.isInitialized ? (auth.user?.uid ?? null) : undefined),
    (uid, previousUid) => {
      if (uid === null) return navigateTo(previousUid ? '/' : '/giris', { replace: true })
    },
    { immediate: true },
  )
})
</script>

<template>
  <AccountTemplate
    v-if="mounted && auth.isInitialized && auth.user"
    :key="auth.user.uid"
    :uid="auth.user.uid"
    :email="auth.user.email ?? ''"
  />
  <main v-else role="status">Oturum kontrol ediliyor…</main>
</template>
