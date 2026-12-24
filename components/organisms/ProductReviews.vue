<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Button from 'primevue/button'
import ReviewForm from '~/components/molecules/ReviewForm.vue'
import ReviewItem from '~/components/molecules/ReviewItem.vue'
import type { useProductReviews } from '~/composables/useReviews'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'

const props = defineProps<{ list: ReturnType<typeof useProductReviews> }>()
const auth = useAuthStore()
const ui = useUiStore()
const { reviews, pending, error, load, average, ownReview, saving, saveError, submit } = props.list
// The server cannot know the session, so decide between form and sign-in after mounting.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
</script>
<template>
  <section class="reviews" aria-labelledby="reviews-heading">
    <h2 id="reviews-heading">Değerlendirmeler</h2>
    <p v-if="reviews.length" class="summary">
      <AtomsReviewStars :rating="average" />
      {{ average.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) }} ·
      {{ reviews.length }} yorum
    </p>

    <template v-if="mounted && auth.isInitialized">
      <Button
        v-if="!auth.user"
        type="button"
        label="Yorum yaz"
        icon="pi pi-pencil"
        severity="secondary"
        outlined
        @click="ui.openLogin()"
      />
      <p v-else-if="ownReview">
        Bu ürünü değerlendirdiniz.
        <NuxtLink to="/hesabim/yorumlarim">Yorumlarım</NuxtLink>
      </p>
      <ReviewForm v-else-if="!pending && !error" :busy="saving" @submit="submit" />
      <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
    </template>

    <p v-if="pending" role="status">Yorumlar yükleniyor…</p>
    <div v-else-if="error" class="error" role="alert">
      <p>{{ error }}</p>
      <AtomsRetryButton @click="load" />
    </div>
    <p v-else-if="!reviews.length">Henüz yorum yok. İlk yorumu siz yazın.</p>
    <ReviewItem
      v-for="review in reviews"
      :key="review.id"
      :review="review"
      :heading="review.authorName"
    />
  </section>
</template>
<style scoped>
.reviews {
  margin-top: 24px;
  padding: clamp(20px, 4vw, 32px);
  border: 1px solid #e9e5e0;
  border-radius: 9px;
  background: #fff;
}
h2 {
  margin: 0 0 10px;
  font-size: 18px;
}
.summary {
  display: flex;
  align-items: center;
  gap: 8px;
}
a {
  color: var(--yildiztek-action-text);
  font-weight: 650;
}
.error {
  color: #902020;
}
</style>
