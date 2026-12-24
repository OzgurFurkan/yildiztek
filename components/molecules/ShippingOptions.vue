<script setup lang="ts">
import { shippingMethods, type ShippingMethod } from '~/types/order'

const selected = defineModel<ShippingMethod>({ required: true })
</script>

<template>
  <fieldset>
    <legend>Kargo seçeneği</legend>
    <label v-for="(option, key) in shippingMethods" :key="key" :class="{ selected: selected === key }">
      <input v-model="selected" type="radio" name="shipping-method" :value="key" />
      <span><strong>{{ option.label }}</strong><br />{{ option.description }}</span>
      <b>Ücretsiz</b>
    </label>
  </fieldset>
</template>

<style scoped>
fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  padding: 0;
  font-size: 1.2rem;
  font-weight: 700;
}

label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 12px;
  padding: 14px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  cursor: pointer;
}

label.selected {
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange-soft);
}

span {
  flex: 1;
}

input {
  flex: none;
  width: 18px;
  height: 18px;
  margin: 3px 0 0;
  accent-color: var(--yildiztek-action-text);
}
</style>
