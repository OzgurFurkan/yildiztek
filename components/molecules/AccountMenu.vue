<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { navigateTo, useRoute } from '#imports'
import Button from 'primevue/button'
import Popover from 'primevue/popover'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const panel = useTemplateRef('panel')
const mounted = ref(false)
const expanded = ref(false)
const failure = ref('')
const ready = computed(() => mounted.value && auth.isInitialized)
const label = computed(() => auth.user?.email?.split('@')[0] || 'Hesabım')

onMounted(() => {
  mounted.value = true
})

function close() {
  panel.value?.hide()
  failure.value = ''
}

watch([() => route.fullPath, () => auth.user?.uid, ready], close)

async function logout() {
  if (auth.isLoading) return
  failure.value = ''
  if (await auth.logout()) {
    close()
    await navigateTo('/')
  } else {
    failure.value = auth.error || 'Çıkış yapılamadı. Lütfen tekrar deneyin.'
  }
}
</script>

<template>
  <Button
    class="account-button"
    type="button"
    text
    :disabled="!ready"
    :aria-label="ready ? label : 'Oturum kontrol ediliyor'"
    aria-haspopup="dialog"
    :aria-expanded="expanded"
    :aria-controls="expanded ? 'account-panel' : undefined"
    @click="panel?.toggle($event)"
  >
    <i class="pi pi-user" aria-hidden="true" />
    <span dir="auto">{{ ready ? label : '…' }}</span>
  </Button>
  <Popover
    id="account-panel"
    ref="panel"
    aria-label="Hesabım"
    @show="expanded = true"
    @hide="expanded = false"
  >
    <div v-if="ready" class="account-options">
      <template v-if="auth.isAuthenticated">
        <bdi v-if="auth.user?.email">{{ auth.user.email }}</bdi>
        <NuxtLink v-if="auth.adminStatus === 'allowed'" to="/admin" @click="close">Yönetim Paneli</NuxtLink>
        <NuxtLink to="/hesabim" @click="close">Hesabım</NuxtLink>
        <NuxtLink to="/hesabim/siparislerim" @click="close">Siparişlerim</NuxtLink>
        <Button
          type="button"
          label="Çıkış Yap"
          icon="pi pi-sign-out"
          severity="secondary"
          :loading="auth.isLoading"
          :disabled="auth.isLoading"
          @click="logout"
        />
        <span v-if="failure" role="alert">{{ failure }}</span>
      </template>
      <template v-else>
        <NuxtLink to="/giris" @click="close">Giriş Yap</NuxtLink>
        <NuxtLink to="/kayit" @click="close">Kayıt Ol</NuxtLink>
      </template>
    </div>
  </Popover>
</template>

<style scoped>
.account-button {
  flex-direction: column;
  gap: 5px;
  min-width: 68px;
  padding: 5px 8px;
  color: var(--yildiztek-action-text);
}
.account-button i {
  font-size: 20px;
}
.account-button span {
  max-width: 110px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 11px;
  font-weight: 600;
}
.account-options {
  display: grid;
  width: min(212px, 65vw);
  gap: 8px;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.account-options bdi {
  padding: 6px 4px 12px;
  font-weight: 600;
}
.account-options a {
  padding: 14px;
  border-radius: 8px;
  color: var(--yildiztek-action-text);
  font-weight: 600;
  text-decoration: none;
}
.account-button:enabled:hover,
.account-options a:hover,
.account-options a:focus-visible {
  color: #a44100;
  background: var(--yildiztek-orange-soft);
}
.account-options [role='alert'] {
  color: #902020;
}
@media (max-width: 760px) {
  .account-button {
    min-width: 42px;
    padding-inline: 7px;
  }
  .account-button span {
    max-width: clamp(42px, 15vw, 76px);
    font-size: 10px;
  }
}
</style>
