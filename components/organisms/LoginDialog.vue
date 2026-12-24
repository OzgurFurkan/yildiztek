<script setup lang="ts">
import Dialog from 'primevue/dialog'
import AuthForm from '~/components/organisms/AuthForm.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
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
    <!-- Stays on the cart after signing in so the guest cart can be merged there. -->
    <AuthForm embedded @success="ui.loginModalOpen = false" />
    <p>
      Henüz hesabın yok mu?
      <NuxtLink :to="{ path: '/kayit', query: { devam: 'sepet' } }">Kayıt ol</NuxtLink>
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
