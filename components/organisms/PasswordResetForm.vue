<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { useNuxtApp } from '#imports'
import Button from 'primevue/button'
import AuthField from '~/components/molecules/AuthField.vue'
import { useEmailAuth } from '~/composables/useEmailAuth'
import { useAuthStore } from '~/stores/auth'
import { emailError } from '~/utils/emailError'

const auth = useAuthStore()
const app = useNuxtApp()
const { resetPassword } = useEmailAuth()
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

const email = ref('')
const attempted = ref(false)
const sent = ref(false)
const failure = ref('')
const form = useTemplateRef('form')
const unavailable = computed(() => mounted.value && !app.$firebaseAuth)
const disabled = computed(
  () => !mounted.value || !auth.isInitialized || unavailable.value || auth.isLoading,
)

async function submit() {
  if (disabled.value) return
  failure.value = ''
  sent.value = false
  attempted.value = true
  if (emailError(email.value)) {
    await nextTick()
    form.value?.querySelector('input')?.focus()
    return
  }
  if (await resetPassword(email.value)) sent.value = true
  else failure.value = auth.error || 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
}
</script>

<template>
  <form
    ref="form"
    method="post"
    novalidate
    :aria-busy="auth.isLoading"
    @submit.prevent="submit"
    @input="sent = false; failure = ''"
  >
    <AuthField
      id="reset-email"
      v-model="email"
      label="E-posta adresi"
      autocomplete="email"
      :error="attempted ? emailError(email) : ''"
    />
    <!-- The same message whether or not an account exists. -->
    <p v-if="sent" class="sent" role="status">
      Bu adresle kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu ve
      spam klasörünü kontrol edin.
    </p>
    <p v-if="unavailable || failure" role="alert">
      {{
        unavailable
          ? 'Oturum hizmeti şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.'
          : failure
      }}
    </p>
    <Button
      type="submit"
      class="submit"
      label="Sıfırlama bağlantısı gönder"
      :loading="mounted && auth.isLoading"
      :disabled="disabled"
    />
  </form>
</template>

<style scoped>
p {
  padding: 12px;
  background: #fff1ef;
  color: #902020;
  font-size: 0.9rem;
  border-radius: 8px;
}
.sent {
  color: #1d5b2c;
  background: #eef8f0;
}
form .submit {
  width: 100%;
  margin-top: 24px;
  min-height: 50px;
  border: none;
  border-radius: 10px;
  background: var(--yildiztek-orange);
  color: #24160b;
  font-weight: 700;
}
</style>
