<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { navigateTo, useNuxtApp, useRoute } from '#imports'
import Button from 'primevue/button'
import AuthField from '~/components/molecules/AuthField.vue'
import { useEmailAuth } from '~/composables/useEmailAuth'
import { useAuthStore } from '~/stores/auth'
import { emailError } from '~/utils/emailError'
import { displayNameError } from '~/utils/userProfile'

// Embedded forms report success and leave navigation to their container.
const props = defineProps({ register: Boolean, embedded: Boolean })
const emit = defineEmits<{ success: [] }>()
const auth = useAuthStore()
const { register: registerAccount, login, needsRetry, retryProfile } = useEmailAuth()
const app = useNuxtApp()
const route = useRoute()
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

const displayName = ref('')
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

const resetLink = computed(() => ({
  path: '/sifremi-unuttum',
  query: route.query.devam === 'sepet' || route.path === '/sepet' ? { devam: 'sepet' } : {},
}))

const errors = computed(() => {
  return {
    displayName: props.register ? displayNameError(displayName.value) : '',
    email: emailError(email.value),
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
  attempted.value = !needsRetry.value
  if (attempted.value && Object.values(errors.value).some(Boolean)) {
    await nextTick()
    const invalid = form.value?.querySelector('[aria-invalid="true"]')
    if (invalid instanceof HTMLElement) invalid.focus()
    return
  }

  submitting.value = true
  try {
    const ok = needsRetry.value
      ? await retryProfile()
      : props.register
        ? await registerAccount(email.value, password.value, displayName.value)
        : await login(email.value, password.value)
    if (needsRetry.value) {
      password.value = repeat.value = ''
      attempted.value = false
      return
    }
    if (!ok) {
      failure.value = auth.error || 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
      return
    }
    password.value = repeat.value = ''
    attempted.value = false
    if (props.embedded) emit('success')
    else await navigateTo(route.query.devam === 'sepet' ? '/sepet' : '/')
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
    <fieldset v-if="!needsRetry" :disabled="submitting">
      <AuthField
        v-if="register"
        id="auth-name"
        v-model="displayName"
        label="Ad Soyad"
        autocomplete="name"
        :error="attempted ? errors.displayName : ''"
      />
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
    <NuxtLink v-if="!register && !needsRetry" class="forgot" :to="resetLink">
      Şifremi unuttum
    </NuxtLink>
    <p v-if="needsRetry" role="alert">
      Oturumunuz açık ancak profiliniz hazırlanamadı. Bağlantınızı kontrol edip tekrar deneyin.
    </p>
    <p v-else-if="unavailable || failure" role="alert">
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
      :label="needsRetry ? 'Profili yeniden dene' : register ? 'Kayıt ol' : 'Giriş yap'"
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
.forgot {
  display: block;
  width: fit-content;
  margin: 12px 0 0 auto;
  color: #a44100;
  font-size: 0.9rem;
  font-weight: 650;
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
