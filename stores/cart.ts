import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { sampleProducts } from '../data/products'
import { MAX_CART_QUANTITY, normalizeCartQuantity, type CartItem } from '../types/cart'
import {
  nextQuantity,
  openAccountCart,
  guestCartKey,
  parseGuestCart,
  saveGuestCart,
  type CartChange,
} from '../utils/cartSync'
import { useAuthStore } from './auth'
import { useUiStore } from './ui'

const prices = new Map(sampleProducts.map(({ id, price }) => [id, price]))
const names = new Map(sampleProducts.map(({ id, name }) => [id, name]))

export const useCartStore = defineStore('cart', () => {
  const app = useNuxtApp()
  const auth = useAuthStore()
  const ui = useUiStore()
  const items = ref<CartItem[]>([])
  const loading = ref(true)
  const saving = ref(false)
  const error = ref('')
  const loadFailed = ref(false)
  const canMerge = ref(false)
  const disabled = computed(() => loading.value || saving.value || loadFailed.value)
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalPrice = computed(() =>
    items.value.reduce((sum, item) => sum + (prices.get(item.productId) ?? 0) * item.quantity, 0),
  )

  let account: Awaited<ReturnType<typeof openAccountCart>>
  let generation = 0
  let timeout: ReturnType<typeof setTimeout> | undefined

  function disconnect() {
    generation++
    clearTimeout(timeout)
    account?.stop()
    account = undefined
    items.value = []
    canMerge.value = false
    loading.value = true
    saving.value = false
    loadFailed.value = false
    error.value = ''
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
      error.value = 'Sepet yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'
    }
    if (!active()) return failLoad()

    try {
      const raw = localStorage.getItem(guestCartKey)
      const local = parseGuestCart(raw)
      if (!uid) {
        items.value = local
        if (raw !== null && JSON.stringify(local) !== raw) saveGuestCart(local)
      } else {
        canMerge.value = local.length > 0
      }
    } catch {
      if (!uid) error.value = 'Misafir sepeti bu tarayıcıdan okunamadı.'
    }
    if (!uid) {
      loading.value = false
      return
    }
    if (!app.$firestore) return failLoad()
    timeout = setTimeout(failLoad, 12000)
    try {
      const connection = await openAccountCart(
        app.$firestore,
        uid,
        active,
        (rows) => {
          if (!active()) return
          clearTimeout(timeout)
          items.value = rows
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

  function announce(change: CartChange, before: number) {
    if (change.kind === 'clear') return ui.notify({ severity: 'info', summary: 'Sepet temizlendi' })
    if (change.kind === 'merge' || change.kind === 'set') return
    let detail = names.get(change.productId)
    if (change.kind === 'add' && (change.quantity ?? 1) > 1) detail += ` × ${change.quantity}`
    if (change.kind === 'add')
      return ui.notify({ severity: 'success', summary: 'Sepete eklendi', detail })
    const removed = change.kind === 'remove' || before <= 1
    const summary = removed ? 'Sepetten çıkarıldı' : 'Sepetteki adet azaltıldı'
    ui.notify({ severity: 'info', summary, detail })
  }

  async function apply(change: CartChange) {
    const version = generation
    const uid = auth.user?.uid
    if (disabled.value || !isCurrent(version, uid)) return false
    error.value = ''
    const before =
      'productId' in change
        ? (items.value.find((item) => item.productId === change.productId)?.quantity ?? 0)
        : 0
    if (!uid) {
      if (change.kind === 'merge') return false
      if (change.kind === 'clear') items.value = []
      else {
        const { productId } = change
        const row = items.value.find((item) => item.productId === productId)
        const quantity = nextQuantity(change, productId, row?.quantity ?? 0)
        if (!quantity) items.value = items.value.filter((item) => item.productId !== productId)
        else if (row) row.quantity = quantity
        else items.value.push({ productId, quantity })
      }
      try {
        saveGuestCart(items.value)
        announce(change, before)
        return true
      } catch {
        error.value = 'Sepet yalnızca bu sekmede güncellendi. Tarayıcıya kaydedilemedi.'
        return false
      }
    }
    if (!account) return false
    saving.value = true
    try {
      await account.write(change)
      if (!isCurrent(version, uid)) return false
      announce(change, before)
      if (change.kind === 'merge') {
        canMerge.value = false
        try {
          // Do not erase a guest cart modified in another tab during the transaction.
          if (
            JSON.stringify(parseGuestCart(localStorage.getItem(guestCartKey))) ===
            JSON.stringify(change.items)
          )
            saveGuestCart([])
        } catch {
          error.value = 'Birleştirme tamamlandı ancak misafir sepeti temizlenemedi.'
        }
      }
      return true
    } catch {
      if (isCurrent(version, uid) && !loadFailed.value)
        error.value = 'Sepet değişikliği kaydedilemedi. Lütfen işlemi tekrar deneyin.'
      return false
    } finally {
      if (version === generation) saving.value = false
    }
  }

  function addProduct(productId: string, quantity = 1) {
    if (!prices.has(productId) || !Number.isSafeInteger(quantity) || quantity < 1) return
    const current = items.value.find((item) => item.productId === productId)?.quantity ?? 0
    if (current + quantity > MAX_CART_QUANTITY) {
      ui.notify({
        severity: 'info',
        summary: 'Adet sınırı aşıldı',
        detail: `Bir üründen en fazla ${MAX_CART_QUANTITY} adet alınabilir. Sepetinizde ${current} adet var.`,
      })
      return
    }
    return apply({ kind: 'add', productId, quantity })
  }

  function removeProduct(productId: string) {
    if (prices.has(productId)) return apply({ kind: 'remove', productId })
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity === 0) return removeProduct(productId)
    const next = normalizeCartQuantity(quantity)
    if (next && prices.has(productId)) return apply({ kind: 'set', productId, quantity: next })
  }

  function decreaseQuantity(productId: string) {
    if (prices.has(productId)) return apply({ kind: 'decrease', productId })
  }

  function mergeGuestCart() {
    if (!canMerge.value || disabled.value || !auth.user) return
    try {
      const guest = parseGuestCart(localStorage.getItem(guestCartKey))
      if (guest.length) return apply({ kind: 'merge', items: guest })
      canMerge.value = false
    } catch {
      error.value = 'Misafir sepeti okunamadı. Birleştirme yapılmadı.'
    }
  }

  function clearCart() {
    return apply({ kind: 'clear', ids: items.value.map((item) => item.productId) })
  }

  return {
    items,
    totalQuantity,
    totalPrice,
    loading,
    saving,
    disabled,
    error,
    loadFailed,
    canMerge,
    connect,
    disconnect,
    mergeGuestCart,
    addProduct,
    removeProduct,
    updateQuantity,
    decreaseQuantity,
    clearCart,
  }
})
