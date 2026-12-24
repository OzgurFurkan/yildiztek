<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import { useMyReviews } from '~/composables/useReviews'
import { sampleProducts } from '~/data/products'

const props = defineProps<{ uid: string }>()
const { reviews, pending, error, load, removing, removeError, remove } = useMyReviews(props.uid)
const names = new Map(sampleProducts.map(({ id, name }) => [id, name]))
const confirming = ref('')
</script>
<template>
  <main class="my-reviews">
    <h1>Yorumlarım</h1>
    <p v-if="removeError" role="alert">{{ removeError }}</p>
    <AtomsStatusMessage v-if="pending">Yorumlar yükleniyor…</AtomsStatusMessage>
    <section v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <AtomsRetryButton @click="load" />
    </section>
    <section v-else-if="!reviews.length">
      <h2>Henüz yorumunuz yok</h2>
      <p>Ürün sayfalarından puan verip yorum yazabilirsiniz.</p>
      <NuxtLink to="/">Alışverişe başla</NuxtLink>
    </section>
    <section v-else>
      <ReviewItem
        v-for="review in reviews"
        :key="review.id"
        :review="review"
        :heading="names.get(review.productId) ?? 'Katalogda bulunmayan ürün'"
        :heading-link="names.has(review.productId) ? `/urun/${review.productId}` : undefined"
      >
        <template v-if="confirming === review.id">
          <Button
            type="button"
            label="Silmeyi onayla"
            severity="danger"
            :loading="removing === review.id"
            :disabled="!!removing"
            @click="remove(review.id)"
          />
          <Button type="button" label="Vazgeç" text @click="confirming = ''" />
        </template>
        <Button
          v-else
          type="button"
          label="Sil"
          icon="pi pi-trash"
          severity="secondary"
          text
          :aria-label="`${names.get(review.productId) ?? 'Ürün'} yorumunu sil`"
          @click="confirming = review.id"
        />
      </ReviewItem>
    </section>
  </main>
</template>
<style scoped>
.my-reviews {
  width: min(100% - 32px, 980px);
  min-height: 50vh;
  margin: 32px auto 64px;
}
h1 {
  font-size: 1.65rem;
}
h2 {
  font-size: 1rem;
}
section {
  padding: clamp(16px, 3vw, 28px);
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  background: var(--yildiztek-surface);
}
a {
  color: var(--yildiztek-action-text);
  font-weight: 650;
}
[role='alert'] {
  color: #902020;
}
</style>
