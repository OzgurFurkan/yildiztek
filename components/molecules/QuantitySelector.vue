<script setup lang="ts">
import { MAX_CART_QUANTITY } from '~/types/cart'

defineProps<{ disabled: boolean }>()
const quantity = defineModel<number>({ required: true })

// Values above the limit are kept so that adding them can explain the limit.
function commit(event: Event) {
  const input = event.target as HTMLInputElement
  const value = Number(input.value)
  quantity.value = Number.isSafeInteger(value) && value >= 1 ? value : 1
  input.value = String(quantity.value)
}
</script>

<template>
  <div class="quantity" role="group" aria-label="Adet">
    <button
      type="button"
      aria-label="Adedi azalt"
      :disabled="disabled || quantity <= 1"
      @click="quantity--"
    >
      −
    </button>
    <input
      type="number"
      aria-label="Adet"
      inputmode="numeric"
      min="1"
      :max="MAX_CART_QUANTITY"
      :value="quantity"
      :disabled="disabled"
      @change="commit"
    />
    <button
      type="button"
      aria-label="Adedi artır"
      :disabled="disabled || quantity >= MAX_CART_QUANTITY"
      @click="quantity++"
    >
      +
    </button>
  </div>
</template>

<style scoped>
.quantity {
  display: flex;
  align-items: stretch;
  gap: 6px;
  width: fit-content;
}
button,
input {
  min-height: 40px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 8px;
  color: var(--yildiztek-charcoal);
  background: white;
  font: inherit;
}
button {
  width: 40px;
  font-size: 1.1rem;
}
button:disabled {
  opacity: 0.5;
}
input {
  width: 64px;
  text-align: center;
}
</style>
