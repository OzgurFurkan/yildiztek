import { sampleProducts } from '~/data/products'
import { useCartStore } from '~/stores/cart'

const storageKey = 'yildiztek:cart:v1'
const productIds = new Set(sampleProducts.map((product) => product.id))
type CartItems = ReturnType<typeof useCartStore>['items']

function parseItems(raw: string): CartItems {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return []
  }

  if (!Array.isArray(data)) return []

  const items: CartItems = []
  const seen = new Set<string>()
  for (const row of data as unknown[]) {
    if (!row || typeof row !== 'object' || !('productId' in row) || !('quantity' in row)) continue
    const { productId, quantity } = row
    if (typeof productId !== 'string' || !productIds.has(productId) || seen.has(productId)) continue
    if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity <= 0) continue

    items.push({ productId, quantity })
    seen.add(productId)
  }
  return items
}

function saveItems(items: CartItems): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(storageKey)
      return
    }
    const rows = items.map(({ productId, quantity }) => ({ productId, quantity }))
    localStorage.setItem(storageKey, JSON.stringify(rows))
  } catch {
    // Storage may be blocked or full. The in-memory cart remains usable.
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const cart = useCartStore()

  function restoreCart(): void {
    let raw: string | null
    try {
      raw = localStorage.getItem(storageKey)
    } catch {
      // Avoid overwriting a cart that could not be read.
      return
    }

    if (raw !== null) {
      cart.items = parseItems(raw)
      if (JSON.stringify(cart.items) !== raw) saveItems(cart.items)
    }

    cart.$subscribe((_mutation, state) => saveItems(state.items), { detached: true, flush: 'sync' })
  }

  nuxtApp.hook('app:mounted', () => {
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', restoreCart)
    } else {
      restoreCart()
    }
  })
})
