<script setup lang="ts">
import type { Review } from '~/types/review'

defineProps<{ review: Review; heading: string; headingLink?: string }>()
</script>
<template>
  <article>
    <header>
      <strong dir="auto">
        <NuxtLink v-if="headingLink" :to="headingLink">{{ heading }}</NuxtLink>
        <template v-else>{{ heading }}</template>
      </strong>
      <AtomsReviewStars :rating="review.rating" />
      <AtomsOrderTime :value="review.createdAt" />
    </header>
    <p dir="auto">{{ review.comment }}</p>
    <slot />
  </article>
</template>
<style scoped>
article {
  padding: 16px 0;
  border-top: 1px solid var(--yildiztek-border);
  overflow-wrap: anywhere;
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  font-size: 13px;
}
a {
  color: var(--yildiztek-action-text);
}
time {
  color: var(--yildiztek-text-muted);
}
p {
  margin: 8px 0;
  line-height: 1.55;
  white-space: pre-line;
}
</style>
