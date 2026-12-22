<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useNuxtApp } from '#imports'
import Button from 'primevue/button'
import AuthField from '~/components/molecules/AuthField.vue'
import { displayNameError, readProfileName, updateProfileName } from '~/utils/userProfile'

const props = defineProps({ uid: { type: String, required: true } })
const app = useNuxtApp()
const name = ref('')
const original = ref('')
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const saved = ref(false)
const validation = computed(() => displayNameError(name.value))
const disabled = computed(
  () => saving.value || !!validation.value || name.value.trim() === original.value,
)

function database() {
  if (!app.$firestore || app.$firebaseAuth?.currentUser?.uid !== props.uid) {
    throw new Error('Profile unavailable')
  }
  return app.$firestore
}

function clearFeedback() {
  saved.value = false
  saveError.value = ''
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const value = await readProfileName(database(), props.uid)
    if (value === null) {
      loadError.value =
        'Profil bulunamadı. Profilinizi oluşturmak için çıkış yapıp tekrar giriş yapın.'
      return
    }
    original.value = name.value = value
  } catch {
    loadError.value = 'Profil yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'
  } finally {
    loading.value = false
  }
}

async function save() {
  if (disabled.value) return
  saving.value = true
  saveError.value = ''
  const value = name.value.trim()
  try {
    await updateProfileName(database(), props.uid, value)
    original.value = name.value = value
    saved.value = true
  } catch {
    saveError.value = 'Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <p v-if="loading" role="status">Profil yükleniyor…</p>
  <div v-else-if="loadError">
    <p role="alert">{{ loadError }}</p>
    <Button type="button" label="Tekrar dene" severity="secondary" @click="load" />
  </div>
  <form v-else novalidate :aria-busy="saving" @submit.prevent="save">
    <fieldset :disabled="saving">
      <AuthField
        id="profile-name"
        v-model="name"
        autocomplete="name"
        label="Ad Soyad"
        hint="En fazla 80 karakter"
        :error="validation"
        @update:model-value="clearFeedback"
      />
    </fieldset>
    <p v-if="saveError" role="alert">{{ saveError }}</p>
    <p v-if="saved" role="status">Ad soyad bilgileriniz güncellendi.</p>
    <Button
      class="save"
      type="submit"
      :label="saving ? 'Kaydediliyor…' : 'Değişiklikleri kaydet'"
      :disabled="disabled"
      :loading="saving"
    />
  </form>
</template>

<style scoped>
fieldset {
  min-width: 0;
  margin: 0;
  border: 0;
  padding: 0;
}
[role='alert'] {
  color: #902020;
}
form [role='status'] {
  color: #18613c;
}
form .save {
  width: 100%;
  margin-top: 24px;
  min-height: 50px;
  background: var(--yildiztek-orange);
  color: #24160b;
  border: none;
  border-radius: 10px;
}
form .save:enabled:hover {
  background: var(--yildiztek-orange-light);
  color: #24160b;
}
</style>
