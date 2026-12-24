<script setup lang="ts">
import { reactive, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import { addressFields, parseAddress } from '~/types/address'
import { addressFormProps, addressFormEvents } from '~/composables/useAddresses'
const props = defineProps({ ...addressFormProps, hideTitle: Boolean })
const emit = defineEmits(addressFormEvents)
const draft = reactive({
  title: props.address?.title ?? '',
  fullName: props.address?.fullName ?? '',
  city: props.address?.city ?? '',
  district: props.address?.district ?? '',
  neighborhood: props.address?.neighborhood ?? '',
  streetAddress: props.address?.streetAddress ?? '',
  phone: props.address?.phone ?? '',
  postalCode: props.address?.postalCode ?? '',
})
const invalid = ref(false)
function submit() {
  if (props.busy) return
  const data = parseAddress(draft)
  invalid.value = !data
  if (data) emit('save', { ...data, postalCode: data.postalCode ?? '' })
}
</script>
<template>
  <form @submit.prevent="submit">
    <h2 v-if="!hideTitle">{{ address ? 'Adresi düzenle' : 'Yeni adres' }}</h2>
    <div
      v-for="(field, key) in addressFields"
      :key="key"
      :class="{ wide: key === 'streetAddress' }"
    >
      <label :for="key">{{ field.label }}</label>
      <Textarea
        v-if="key === 'streetAddress'"
        :id="key"
        v-model="draft[key]"
        required
        rows="3"
        :maxlength="field.max"
        :autocomplete="field.autocomplete"
        :disabled="busy"
      />
      <InputText
        v-else
        :id="key"
        v-model="draft[key]"
        :type="key === 'phone' ? 'tel' : 'text'"
        :required="key !== 'postalCode'"
        :maxlength="field.max"
        :autocomplete="field.autocomplete"
        :disabled="busy"
        :inputmode="key === 'postalCode' ? 'numeric' : undefined"
      />
    </div>
    <p v-if="invalid" role="alert">
      Zorunlu alanları boş bırakmayın. Telefon 10–15 rakam, varsa posta kodu 5 rakam olmalıdır.
    </p>
    <footer>
      <Button type="submit" label="Kaydet" :loading="busy" :disabled="busy" />
      <Button
        type="button"
        label="Vazgeç"
        severity="secondary"
        :disabled="busy"
        @click="emit('cancel')"
      />
    </footer>
  </form>
</template>
<style scoped>
form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
h2,
.wide,
p,
footer {
  grid-column: 1/-1;
  margin: 0;
}
label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
}
input,
textarea {
  width: 100%;
  min-width: 0;
  font-size: 1rem;
  padding: 12px;
  border: 1px solid #a99e94;
  border-radius: 9px;
  background: white;
  color: var(--yildiztek-charcoal);
}
textarea {
  resize: vertical;
}
footer {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
p {
  color: #a22b16;
}
@media (max-width: 600px) {
  form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
