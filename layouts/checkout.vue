<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useState } from '#imports'
import CheckoutSteps from '~/components/molecules/CheckoutSteps.vue'

const route = useRoute()
// Payment progress lives in CheckoutTemplate; 0 hides the indicator (session check, receipt).
const checkoutStep = useState('checkout-step', () => 0)
const step = computed(() => (route.name === 'sepet' ? 1 : checkoutStep.value))
</script>

<template>
  <OrganismsAppHeader />
  <div v-if="step" class="steps" :class="{ payment: route.name !== 'sepet' }">
    <CheckoutSteps :step="step" />
  </div>
  <slot />
  <OrganismsAppFooter />
</template>

<style scoped>
.steps {
  max-width: 1060px;
  margin: 0 auto;
  padding: 36px 24px 0;
}
.steps.payment {
  padding-inline: 20px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
@media (max-width: 760px) {
  .steps,
  .steps.payment {
    padding: 20px 12px 0;
  }
}
</style>
