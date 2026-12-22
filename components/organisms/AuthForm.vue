<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { navigateTo, useNuxtApp } from '#imports'
import Button from 'primevue/button'
import AuthField from '~/components/molecules/AuthField.vue'
import { useEmailAuth } from '~/composables/useEmailAuth'
import { useAuthStore } from '~/stores/auth'

const props = defineProps({ register: Boolean })
const auth = useAuthStore()
const { register: registerAccount, login } = useEmailAuth()
const app = useNuxtApp()
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

const email = ref('')
const password = ref('')
const repeat = ref('')
const attempted = ref(false)
const submitting = ref(false)
const failure = ref('')
const form = useTemplateRef('form')
const unavailable = computed(() => mounted.value && !app.$firebaseAuth)
const busy = computed(() => submitting.value || auth.isLoading)
const disabled = computed(
  () => !mounted.value || !auth.isInitialized || unavailable.value || busy.value,
)

const errors = computed(() => {
  const address = email.value.trim()
  return {
    email: !address
      ? 'E-posta adresinizi girin.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
        ? 'Geçerli bir e-posta adresi girin.'
        : '',
    password: !password.value
      ? 'Şifrenizi girin.'
      : props.register && password.value.length < 6
        ? 'En az 6 karakter kullanın.'
        : '',
    repeat: !props.register
      ? ''
      : !repeat.value
        ? 'Şifrenizi tekrar girin.'
        : repeat.value !== password.value
          ? 'Şifreler eşleşmiyor.'
          : '',
  }
})

async function submit() {
  if (disabled.value) return
  failure.value = ''
  attempted.value = true
  if (Object.values(errors.value).some(Boolean)) {
    await nextTick()
    const invalid = form.value?.querySelector('[aria-invalid="true"]')
    if (invalid instanceof HTMLElement) invalid.focus()
    return
  }

  submitting.value = true
  try {
    const ok = props.register
      ? await registerAccount(email.value, password.value)
      : await login(email.value, password.value)
    if (!ok) {
      failure.value = auth.error || 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
      return
    }
    password.value = repeat.value = ''
    attempted.value = false
    await navigateTo('/')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form
    ref="form"
    method="post"
    novalidate
    :aria-busy="busy"
    @submit.prevent="submit"
    @input="failure = ''"
  >
    <fieldset :disabled="submitting">
      <AuthField
        id="auth-email"
        v-model="email"
        label="E-posta adresi"
        autocomplete="email"
        :error="attempted ? errors.email : ''"
      />
      <AuthField
        id="auth-password"
        v-model="password"
        label="Şifre"
        :autocomplete="register ? 'new-password' : 'current-password'"
        :hint="register ? 'En az 6 karakter kullanın.' : undefined"
        :error="attempted ? errors.password : ''"
      />
      <AuthField
        v-if="register"
        id="auth-repeat"
        v-model="repeat"
        label="Şifre tekrarı"
        autocomplete="new-password"
        :error="attempted ? errors.repeat : ''"
      />
    </fieldset>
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
      :loading="mounted && busy"
      :disabled="disabled"
      :label="register ? 'Kayıt ol' : 'Giriş yap'"
      icon="pi pi-arrow-right"
      icon-pos="right"
    />
  </form>
</template>

<style scoped>
fieldset {
  display: grid;
  gap: 18px;
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
p {
  padding: 12px;
  background: #fff1ef;
  color: #902020;
  font-size: 0.9rem;
  border-radius: 8px;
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
  gap: 12px;
}
form .submit:enabled:hover {
  background: var(--yildiztek-orange-light);
  color: #24160b;
}
form .submit:focus-visible {
  outline: 3px solid var(--yildiztek-charcoal);
  outline-offset: 3px;
}
</style>
