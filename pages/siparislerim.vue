<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { navigateTo, useHead, useRoute } from '#imports'
import OrdersTemplate from '~/components/templates/OrdersTemplate.vue'
import { useAuthStore } from '~/stores/auth'

defineOptions({ name: 'OrdersPage' })
// eslint-disable-next-line no-undef -- Nuxt page macro
definePageMeta({ layout: 'account', middleware: 'auth', path: '/hesabim/siparislerim/:id?' })
const route = useRoute()
const auth = useAuthStore()
const mounted = ref(false)
const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''))
useHead(() => ({ title: (id.value ? 'Sipariş Detayı' : 'Siparişlerim') + ' | Yıldıztek' }))

onMounted(() => {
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
  <OrdersTemplate
    v-if="mounted && auth.isInitialized && auth.user"
    :key="auth.user.uid + ':' + id"
    :uid="auth.user.uid"
    :order-id="id"
  />
  <main v-else role="status">Oturum kontrol ediliyor…</main>
</template>
