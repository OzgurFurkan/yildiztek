import { computed, onMounted, ref } from 'vue'
import { useNuxtApp } from '#imports'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import type { Review, ReviewInput } from '~/types/review'
import { createReview, deleteReview, fetchReviews } from '~/utils/reviews'

function useReviewList(field: 'productId' | 'userId', value: string) {
  const app = useNuxtApp()
  const reviews = ref<Review[]>([])
  const pending = ref(true)
  const error = ref('')

  function database() {
    if (!app.$firestore) throw new Error('Reviews unavailable')
    return app.$firestore
  }

  async function load() {
    pending.value = true
    error.value = ''
    try {
      reviews.value = await fetchReviews(database(), field, value)
    } catch {
      error.value = 'Yorumlar yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'
    } finally {
      pending.value = false
    }
  }

  onMounted(load)
  return { reviews, pending, error, load, database }
}

export function useProductReviews(productId: string) {
  const list = useReviewList('productId', productId)
  const auth = useAuthStore()
  const ui = useUiStore()
  const saving = ref(false)
  const saveError = ref('')
  const ownReview = computed(() =>
    list.reviews.value.find((review) => review.userId === auth.user?.uid),
  )
  const average = computed(() => {
    const rows = list.reviews.value
    return rows.length ? rows.reduce((sum, row) => sum + row.rating, 0) / rows.length : 0
  })

  async function submit(input: ReviewInput) {
    const uid = auth.user?.uid
    if (saving.value || !uid) return
    saving.value = true
    saveError.value = ''
    try {
      const result = await createReview(list.database(), uid, productId, input)
      if (result === 'no-profile') {
        saveError.value = 'Profil bulunamadı. Çıkış yapıp tekrar giriş yapın.'
        return
      }
      if (result === 'created')
        ui.notify({ severity: 'success', summary: 'Yorumunuz yayınlandı' })
      else saveError.value = 'Bu ürünü daha önce değerlendirdiniz.'
      await list.load()
    } catch {
      saveError.value = 'Yorum kaydedilemedi. Lütfen tekrar deneyin.'
    } finally {
      saving.value = false
    }
  }

  return { ...list, average, ownReview, saving, saveError, submit }
}

export function useMyReviews(userId: string) {
  const list = useReviewList('userId', userId)
  const ui = useUiStore()
  const removing = ref('')
  const removeError = ref('')

  async function remove(id: string) {
    if (removing.value) return
    removing.value = id
    removeError.value = ''
    try {
      await deleteReview(list.database(), id)
      list.reviews.value = list.reviews.value.filter((review) => review.id !== id)
      ui.notify({ severity: 'info', summary: 'Yorumunuz silindi' })
    } catch {
      removeError.value = 'Yorum silinemedi. Lütfen tekrar deneyin.'
    } finally {
      removing.value = ''
    }
  }

  return { ...list, removing, removeError, remove }
}
