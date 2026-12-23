<script setup lang="ts">
import { orderLabels } from '~/types/order'

defineProps({
  status: { type: String, required: true },
  detailed: { type: Boolean, required: true },
})
const labels = new Map(Object.entries(orderLabels))
const steps = ['confirmed', 'preparing', 'shipped', 'delivered']
</script>

<template>
  <strong
    v-if="!detailed || status === 'cancelled' || !steps.includes(status)"
    :class="{ cancelled: status === 'cancelled' }"
  >
    <i v-if="status === 'cancelled'" class="pi pi-times-circle" aria-hidden="true" />
    <i v-else-if="steps.includes(status)" class="pi pi-check-circle" aria-hidden="true" />
    {{ labels.get(status) ?? 'Durum bilinmiyor' }}
  </strong>
  <ol v-else aria-label="Sipariş durumu">
    <li
      v-for="(step, index) in steps"
      :key="step"
      :aria-current="status === step ? 'step' : undefined"
      :class="{ reached: index <= steps.indexOf(status) }"
    >
      <i
        :class="index <= steps.indexOf(status) ? 'pi pi-check-circle' : 'pi pi-circle'"
        aria-hidden="true"
      />
      {{ labels.get(step) }}
    </li>
  </ol>
</template>

<style scoped>
strong {
  color: #665f59;
}
.pi-check-circle {
  color: #187442;
}
.cancelled {
  color: #a62525;
}
ol {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 0;
  list-style: none;
}
li {
  padding: 12px 4px;
  border-top: 4px solid var(--yildiztek-border);
  color: #665f59;
}
.reached {
  border-color: #187442;
  color: var(--yildiztek-charcoal);
}
[aria-current] {
  font-weight: 750;
  background: #edf8f1;
}
@media (max-width: 660px) {
  ol {
    grid-template-columns: 1fr;
  }
  li {
    border-top: none;
    border-left: 4px solid var(--yildiztek-border);
    padding-left: 12px;
  }
}
</style>
