import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { sampleProducts } from '../data/products'
import type { Product } from '../types/catalog'

interface CartItem {
  productId: Product['id']
  quantity: number
}

const prices = new Map(sampleProducts.map(({ id, price }) => [id, price]))

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const totalQuantity = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const totalPrice = computed(() =>
    items.value.reduce((sum, item) => sum + (prices.get(item.productId) ?? 0) * item.quantity, 0),
  )

  function addProduct(productId: Product['id']): void {
    if (!prices.has(productId)) return

    const item = items.value.find((entry) => entry.productId === productId)
    if (item) {
      item.quantity += 1
    } else {
      items.value.push({ productId, quantity: 1 })
    }
  }

  function removeProduct(productId: Product['id']): void {
    items.value = items.value.filter((item) => item.productId !== productId)
  }

  function updateQuantity(productId: Product['id'], quantity: number): void {
    if (!Number.isSafeInteger(quantity) || quantity < 0) return
    if (quantity === 0) {
      removeProduct(productId)
      return
    }

    const item = items.value.find((entry) => entry.productId === productId)
    if (item) item.quantity = quantity
  }

  function clearCart(): void {
    items.value = []
  }

  return { items, totalQuantity, totalPrice, addProduct, removeProduct, updateQuantity, clearCart }
})
