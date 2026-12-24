<script setup lang="ts">
import Button from 'primevue/button'
import AddressDialog from '~/components/organisms/AddressDialog.vue'
import { checkoutAddressEvents, useCheckoutAddresses } from '~/composables/useCheckoutAddresses'
const props = defineProps({ uid: { type: String, required: true }, disabled: Boolean })
const emit = defineEmits(checkoutAddressEvents)
const {
  ready,
  busy,
  error,
  success,
  load,
  addresses,
  same,
  choices,
  fields,
  adding,
  delivery,
  billing,
  save,
  cancel,
} = useCheckoutAddresses(props.uid)
function reload() {
  cancel()
  return load()
}
function proceed() {
  if (delivery.value && billing.value && !props.disabled && !busy.value)
    emit('proceed', delivery.value, billing.value)
}
</script>
<template>
  <section class="address-choice">
    <p v-if="busy" role="status">{{ adding ? 'Adres kaydediliyor…' : 'Adresler yükleniyor…' }}</p>
    <div v-if="error && !adding" role="alert">
      {{ error }} <Button label="Yeniden dene" @click="load" />
    </div>
    <p v-else-if="success && !adding" role="status">{{ success }}</p>
    <AddressDialog
      :open="!!adding"
      :address="null"
      :busy="busy"
      :error="error"
      @save="save"
      @cancel="cancel"
      @reload="reload"
    />
    <template v-if="ready">
      <div v-for="field in fields" :key="field">
        <fieldset>
          <legend>{{ field === 'delivery' ? 'Teslimat adresi' : 'Fatura adresi' }}</legend>
          <p v-if="!addresses.length">Henüz kayıtlı adresiniz yok.</p>
          <label
            v-for="row in addresses"
            :key="row.addressId"
            class="option"
            :class="{ selected: choices[field] === row.addressId }"
          >
            <input v-model="choices[field]" type="radio" :name="field" :value="row.addressId" />
            <span
              ><strong>{{ row.title }}</strong
              ><br />{{ row.fullName }} · {{ row.phone }}<br />{{ row.neighborhood }},
              {{ row.streetAddress }}<br />{{ row.district }} / {{ row.city }}
              {{ row.postalCode }}</span
            >
          </label>
          <Button
            class="add"
            icon="pi pi-plus"
            label="Yeni adres ekle"
            severity="secondary"
            @click="adding = field"
          />
        </fieldset>
        <label v-if="field === 'delivery'" class="same"
          ><input v-model="same" type="checkbox" />Fatura adresim teslimat adresimle aynı</label
        >
      </div>
      <Button
        class="next"
        label="Kargoya geç"
        icon="pi pi-arrow-right"
        icon-pos="right"
        :disabled="disabled || busy || !delivery || !billing"
        @click="proceed"
      />
    </template>
  </section>
</template>
<style scoped>
fieldset {
  margin: 0;
  border: 0;
  padding: 0;
  min-width: 0;
}
legend {
  font-size: 1.2rem;
  font-weight: 700;
  padding: 0;
}
label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
}
.option {
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--yildiztek-border);
  margin-top: 12px;
  font-size: 0.95rem;
}
.selected {
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange-soft);
}
input {
  flex: none;
  margin: 3px 0 0;
  width: 18px;
  height: 18px;
  accent-color: var(--yildiztek-action-text);
}
.same {
  margin: 20px 0;
  font-weight: 600;
}
button {
  padding: 12px 16px;
  border-radius: 10px;
  font-weight: 600;
  gap: 8px;
}
.add {
  margin-top: 12px;
}
.next {
  margin-top: 18px;
  width: 100%;
  background: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  border: none;
}
.next:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
[role='alert'] {
  color: #a22b16;
}
</style>
