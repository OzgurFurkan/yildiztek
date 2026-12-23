<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useSeoMeta({
  title: () => (missing.value ? 'Sayfa bulunamadı | Yıldıztek' : 'Bir sorun oluştu | Yıldıztek'),
  robots: 'noindex',
})
</script>
<template>
  <main>
    <AtomsBrandLogo />
    <p>{{ error.statusCode }}</p>
    <h1>{{ missing ? 'Sayfa bulunamadı' : 'Sayfa yüklenemedi' }}</h1>
    <p>
      {{
        missing
          ? 'Bağlantıyı kontrol edin veya ana sayfadan arama yapın.'
          : 'Bir süre sonra tekrar deneyin.'
      }}
    </p>
    <AtomsRetryButton v-if="!missing" @click="reloadNuxtApp({ force: true })" />
    <button type="button" @click="clearError({ redirect: '/' })">Ana sayfaya dön</button>
  </main>
</template>
<style scoped>
main {
  text-align: center;
  padding: 12vh 18px;
  color: var(--yildiztek-charcoal);
}
button {
  margin: 8px;
  background: var(--yildiztek-orange);
  border: none;
  padding: 13px 18px;
  border-radius: 8px;
  color: #24201b;
  cursor: pointer;
  font-weight: 700;
}
</style>
