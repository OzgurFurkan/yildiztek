<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Textarea from 'primevue/textarea'
import StarRatingInput from '~/components/atoms/StarRatingInput.vue'
import type { ReviewInput } from '~/types/review'
import { isReviewRating, REVIEW_MAX_LENGTH, reviewCommentError } from '~/utils/reviews'

defineProps<{ busy: boolean }>()
const emit = defineEmits<{ submit: [input: ReviewInput] }>()

const rating = ref(0)
const comment = ref('')
const attempted = ref(false)
const ratingError = computed(() => (isReviewRating(rating.value) ? '' : 'Bir puan seçin.'))
const commentError = computed(() => reviewCommentError(comment.value))

function submit() {
  attempted.value = true
  if (commentError.value || !isReviewRating(rating.value)) return
  emit('submit', { rating: rating.value, comment: comment.value })
}
</script>
<template>
  <form novalidate :aria-busy="busy" @submit.prevent="submit">
    <StarRatingInput v-model="rating" name="review-rating" :invalid="attempted && !!ratingError" />
    <p v-if="attempted && ratingError" class="error" role="alert">{{ ratingError }}</p>
    <label for="review-comment">Yorumunuz</label>
    <Textarea
      id="review-comment"
      v-model="comment"
      rows="4"
      :maxlength="REVIEW_MAX_LENGTH"
      :invalid="attempted && !!commentError"
      :aria-invalid="attempted && !!commentError"
      :aria-describedby="attempted && commentError ? 'review-comment-error' : undefined"
    />
    <p v-if="attempted && commentError" id="review-comment-error" class="error" role="alert">
      {{ commentError }}
    </p>
    <small>Adınız ve yorumunuz herkese görünür.</small>
    <Button type="submit" label="Yorumu gönder" :loading="busy" :disabled="busy" />
  </form>
</template>
<style scoped>
form {
  display: grid;
  gap: 8px;
  justify-items: start;
  margin-block: 16px;
}
label {
  font-size: 0.9rem;
  font-weight: 600;
}
textarea {
  width: 100%;
  resize: vertical;
}
small {
  color: var(--yildiztek-text-muted);
}
.error {
  margin: 0;
  color: #902020;
  font-size: 0.85rem;
}
button {
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange);
  color: #272625;
}
</style>
