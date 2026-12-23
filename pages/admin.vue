<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { navigateTo, useHead } from '#imports'
import Button from 'primevue/button'
import AdminTemplate from '~/components/templates/AdminTemplate.vue'
import { useAuthStore } from '~/stores/auth'

defineOptions({ name: 'AdminPage' })
useHead({ title: 'Yönetim Paneli | Yıldıztek', meta: [{ name: 'robots', content: 'noindex' }] })
const auth = useAuthStore()
const mounted = ref(false)

onMounted(() => {
  if (auth.user && auth.adminStatus !== 'checking') void auth.checkAdmin()
  mounted.value = true
  watch(
    () => auth.isInitialized && !auth.user,
    (guest) => {
      if (guest) void navigateTo('/giris', { replace: true })
    },
    { immediate: true },
  )
})
</script>

<template>
  <main
    v-if="!mounted || !auth.isInitialized || !auth.user || auth.adminStatus === 'checking'"
    class="access"
    role="status"
  >
    Yönetici erişimi kontrol ediliyor…
  </main>
  <AdminTemplate
    v-else-if="auth.adminStatus === 'allowed'"
    :account="auth.user.email || auth.user.uid"
  />
  <main v-else class="access">
    <h1>{{ auth.adminStatus === 'error' ? 'Yetki doğrulanamadı' : 'Yönetici yetkisi gerekli' }}</h1>
    <Button v-if="auth.adminStatus === 'error'" label="Tekrar dene" @click="auth.checkAdmin()" />
    <NuxtLink v-else to="/">Ana sayfaya dön</NuxtLink>
  </main>
</template>

<style scoped>
.access {
  min-height: 45vh;
  padding: 64px 20px;
  text-align: center;
}
.access a {
  color: inherit;
  text-decoration-color: var(--yildiztek-orange);
}
</style>
