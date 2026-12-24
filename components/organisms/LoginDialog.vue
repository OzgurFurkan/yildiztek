<script setup lang="ts">
import { useRoute } from '#imports'
import Dialog from 'primevue/dialog'
import AuthForm from '~/components/organisms/AuthForm.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
const route = useRoute()
</script>

<template>
  <Dialog
    v-model:visible="ui.loginModalOpen"
    modal
    dismissable-mask
    :draggable="false"
    header="Giriş yap"
    :style="{ width: 'min(460px, calc(100vw - 32px))' }"
  >
    <!-- Stays on the current page after signing in, e.g. to merge the guest cart. -->
    <AuthForm embedded @success="ui.loginModalOpen = false" />
    <p>
      Henüz hesabın yok mu?
      <NuxtLink :to="{ path: '/kayit', query: route.path === '/sepet' ? { devam: 'sepet' } : {} }">Kayıt ol</NuxtLink>
    </p>
  </Dialog>
</template>

<style scoped>
p {
  margin: 20px 0 0;
  text-align: center;
}
a {
  color: #a44100;
  font-weight: 700;
}
</style>
