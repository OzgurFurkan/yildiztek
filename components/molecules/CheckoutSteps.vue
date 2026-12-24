<script setup lang="ts">
defineProps({ step: { type: Number, required: true } })
</script>
<template>
  <ol aria-label="Sipariş adımları">
    <li
      v-for="(label, index) in ['Sepetim', 'Adres', 'Kargo', 'Ödeme']"
      :key="label"
      :aria-current="step === index + 1 ? 'step' : undefined"
      :class="{ done: index + 1 < step }"
    >
      <span aria-hidden="true">{{ step > index + 1 ? '✓' : index + 1 }}</span>{{ label }}
    </li>
  </ol>
</template>
<style scoped>
ol {
  display: flex;
  list-style: none;
  margin: 0 auto 24px;
  padding: 0;
  max-width: 680px;
  gap: 6px;
}
li {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: #625b55;
  font-weight: 600;
  border-bottom: 3px solid var(--yildiztek-border);
  padding-bottom: 12px;
}
span {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #eeeae6;
}
[aria-current],
.done {
  border-color: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
}
[aria-current] span {
  background: var(--yildiztek-orange);
}
.done span {
  background: var(--yildiztek-orange-soft);
}
@media (max-width: 480px) {
  li {
    font-size: 0.84rem;
    gap: 4px;
  }
  span {
    width: 21px;
    height: 21px;
  }
}
</style>
