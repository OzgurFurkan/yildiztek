import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { useNuxtApp } from '#imports'
import { sampleProducts } from '../data/products'
import type { FavoriteChange } from '../types/favorite'
import {
  guestFavoritesKey,
  openAccountFavorites,
  parseGuestFavorites,
  saveGuestFavorites,
} from '../utils/favoritesSync'
import { useAuthStore } from './auth'
import { useUiStore } from './ui'

const names = new Map(sampleProducts.map(({ id, name }) => [id, name]))

export const useFavoritesStore = defineStore('favorites', () => {
  const app = useNuxtApp()
  const auth = useAuthStore()
  const ui = useUiStore()
  const ids = ref<string[]>([])
  const loading = ref(true)
  const saving = ref(false)
  const error = ref('')
  /** Product whose button raised the current error, so only that card repeats it. */
  const failedId = ref('')
  const loadFailed = ref(false)
  const canMerge = ref(false)
  const busy = computed(() => loading.value || saving.value)

  let account: Awaited<ReturnType<typeof openAccountFavorites>>
  let generation = 0
  let timeout: ReturnType<typeof setTimeout> | undefined

  function disconnect() {
    generation++
    clearTimeout(timeout)
    account?.stop()
    account = undefined
    ids.value = []
    canMerge.value = false
    loading.value = true
    saving.value = false
    loadFailed.value = false
    error.value = ''
    failedId.value = ''
  }
  onScopeDispose(disconnect)

  function isCurrent(version: number, uid: string | undefined) {
    return (
      version === generation &&
      auth.isInitialized &&
      auth.user?.uid === uid &&
      app.$firebaseAuth?.currentUser?.uid === uid
    )
  }

  async function connect() {
    disconnect()
    const version = generation
    const uid = auth.user?.uid
    if (!import.meta.client || !auth.isInitialized) return
    const active = () => isCurrent(version, uid)
    function failLoad() {
      if (version !== generation) return
      clearTimeout(timeout)
      loading.value = false
      loadFailed.value = true
      error.value = 'Favoriler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'
    }
    if (!active()) return failLoad()

    try {
      const raw = localStorage.getItem(guestFavoritesKey)
      const local = parseGuestFavorites(raw)
      if (!uid) {
        ids.value = local
        if (raw !== null && JSON.stringify(local) !== raw) saveGuestFavorites(local)
      } else {
        canMerge.value = local.length > 0
      }
    } catch {
      if (!uid) error.value = 'Misafir favorileri bu tarayıcıdan okunamadı.'
    }
    if (!uid) {
      loading.value = false
      return
    }
    if (!app.$firestore) return failLoad()
    timeout = setTimeout(failLoad, 12000)
    try {
      const connection = await openAccountFavorites(
        app.$firestore,
        uid,
        active,
        (rows) => {
          if (!active()) return
          clearTimeout(timeout)
          ids.value = rows
          loading.value = false
          if (loadFailed.value) error.value = ''
          loadFailed.value = false
        },
        failLoad,
      )
      if (active()) account = connection
      else connection?.stop()
    } catch {
      failLoad()
    }
  }

  function announce(change: FavoriteChange) {
    if (change.kind === 'merge') return
    ui.notify({
      severity: change.kind === 'add' ? 'success' : 'info',
      summary: change.kind === 'add' ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı',
      detail: names.get(change.productId),
    })
  }

  async function apply(change: FavoriteChange) {
    const version = generation
    const uid = auth.user?.uid
    if (busy.value || loadFailed.value || !isCurrent(version, uid)) return
    error.value = ''
    failedId.value = ''
    const target = change.kind === 'merge' ? '' : change.productId
    if (!uid) {
      if (change.kind === 'merge') return
      ids.value = ids.value.filter((id) => id !== change.productId)
      if (change.kind === 'add') ids.value.push(change.productId)
      try {
        saveGuestFavorites(ids.value)
        announce(change)
      } catch {
        failedId.value = target
        error.value = 'Favoriler yalnızca bu sekmede güncellendi. Tarayıcıya kaydedilemedi.'
      }
      return
    }
    if (!account) return
    saving.value = true
    try {
      await account.write(change)
      if (!isCurrent(version, uid)) return
      announce(change)
      if (change.kind === 'merge') {
        canMerge.value = false
        try {
          // Do not erase guest favorites modified in another tab during the transaction.
          const guest = parseGuestFavorites(localStorage.getItem(guestFavoritesKey))
          if (JSON.stringify(guest) === JSON.stringify(change.ids)) saveGuestFavorites([])
        } catch {
          error.value = 'Ekleme tamamlandı ancak misafir favorileri temizlenemedi.'
        }
      }
    } catch {
      if (isCurrent(version, uid) && !loadFailed.value) {
        failedId.value = target
        error.value = 'Favori kaydedilemedi. Lütfen işlemi tekrar deneyin.'
      }
    } finally {
      if (version === generation) saving.value = false
    }
  }

  function isFavorite(productId: string) {
    return ids.value.includes(productId)
  }

  function toggle(productId: string) {
    if (!names.has(productId)) return
    if (loadFailed.value) {
      // The saved state is unknown, so reload it instead of guessing.
      void connect()
      failedId.value = productId
      return
    }
    return apply({ kind: isFavorite(productId) ? 'remove' : 'add', productId })
  }

  function mergeGuestFavorites() {
    if (!canMerge.value || busy.value || loadFailed.value || !auth.user) return
    try {
      const guest = parseGuestFavorites(localStorage.getItem(guestFavoritesKey))
      if (guest.length) return apply({ kind: 'merge', ids: guest })
      canMerge.value = false
    } catch {
      error.value = 'Misafir favorileri okunamadı. Ekleme yapılmadı.'
    }
  }

  return {
    ids,
    loading,
    saving,
    busy,
    error,
    failedId,
    loadFailed,
    canMerge,
    connect,
    disconnect,
    isFavorite,
    toggle,
    mergeGuestFavorites,
  }
})
