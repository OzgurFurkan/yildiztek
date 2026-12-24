<script setup lang="ts">
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue'
import InputText from 'primevue/inputtext'
import { validateCard, type CardFields } from '~/utils/cardValidation'

defineProps<{ disabled: boolean }>()

// Card data lives only in this component: no store, storage, request or emit.
const card = reactive<CardFields>({ holder: '', number: '', expiry: '', cvv: '' })
const touched = reactive<Record<keyof CardFields, boolean>>({
  holder: false,
  number: false,
  expiry: false,
  cvv: false,
})
const submitted = ref(false)
const errors = computed(() => validateCard(card))
const root = useTemplateRef<HTMLFieldSetElement>('root')

const fields: {
  key: keyof CardFields
  label: string
  placeholder: string
  inputmode: 'text' | 'numeric'
  maxlength: number
}[] = [
  { key: 'holder', label: 'Kart sahibi', placeholder: 'Ad Soyad', inputmode: 'text', maxlength: 60 },
  { key: 'number', label: 'Kart numarası', placeholder: '0000 0000 0000 0000', inputmode: 'numeric', maxlength: 23 },
  { key: 'expiry', label: 'Son kullanma', placeholder: 'AA/YY', inputmode: 'numeric', maxlength: 7 },
  { key: 'cvv', label: 'CVV', placeholder: '000', inputmode: 'numeric', maxlength: 4 },
]

const shownError = (key: keyof CardFields) =>
  submitted.value || touched[key] ? errors.value[key] : ''

/** Shows every error and focuses the first invalid field. */
function validate() {
  submitted.value = true
  const valid = Object.values(errors.value).every((message) => !message)
  if (!valid)
    void nextTick(() => root.value?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
  return valid
}

defineExpose({ validate })
</script>

<template>
  <fieldset ref="root" :disabled="disabled">
    <legend>Kart bilgileri</legend>
    <p class="demo">
      <strong>Demo, gerçek kart girmeyin.</strong> Bilgiler kaydedilmez ve gönderilmez. Deneme
      numarası: 4242 4242 4242 4242
    </p>
    <div class="fields">
      <div v-for="field in fields" :key="field.key" :class="['field', field.key]">
        <label :for="`card-${field.key}`">{{ field.label }}</label>
        <InputText
          :id="`card-${field.key}`"
          v-model="card[field.key]"
          :type="field.key === 'cvv' ? 'password' : 'text'"
          :inputmode="field.inputmode"
          :maxlength="field.maxlength"
          :placeholder="field.placeholder"
          autocomplete="off"
          spellcheck="false"
          :invalid="!!shownError(field.key)"
          :aria-invalid="!!shownError(field.key)"
          :aria-describedby="shownError(field.key) ? `card-${field.key}-error` : undefined"
          @blur="touched[field.key] = true"
        />
        <small v-if="shownError(field.key)" :id="`card-${field.key}-error`" role="alert">
          {{ shownError(field.key) }}
        </small>
      </div>
    </div>
  </fieldset>
</template>

<style scoped>
fieldset {
  min-width: 0;
  margin: 24px 0 0;
  padding: 0;
  border: 0;
}
legend {
  padding: 0;
  font-size: 1.2rem;
  font-weight: 700;
}
.demo {
  padding: 12px;
  border-radius: 10px;
  background: var(--yildiztek-orange-soft);
  font-size: 0.9rem;
}
.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.holder,
.number {
  grid-column: 1 / -1;
}
label {
  font-size: 0.9rem;
  font-weight: 600;
}
input {
  width: 100%;
  min-width: 0;
}
small {
  color: #a22b16;
}
</style>
