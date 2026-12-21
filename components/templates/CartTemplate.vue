<script setup lang="ts">
import { computed } from 'vue'
import CartItem from '~/components/molecules/CartItem.vue'
import { sampleProducts } from '~/data/products'
import { useCartStore } from '~/stores/cart'
import { formatCartPrice } from '~/utils/formatCartPrice'

const cart = useCartStore()
const products = new Map(sampleProducts.map((product) => [product.id, product]))
const rows = computed(() =>
  cart.items.flatMap(({ productId, quantity }) => {
    const product = products.get(productId)
    return product ? [{ product, quantity }] : []
  }),
)
</script>

<template>
  <main class="cart">
    <header>
      <h1>Sepetim</h1>
      <button v-if="rows.length" type="button" @click="cart.clearCart()">
        Sepeti temizle
      </button>
    </header>

    <template v-if="rows.length">
      <ul aria-label="Sepetteki ürünler">
        <CartItem
          v-for="{ product, quantity } in rows"
          :key="product.id"
          :product="product"
          :quantity="quantity"
          @change-quantity="cart.updateQuantity(product.id, $event)"
          @remove="cart.removeProduct(product.id)"
        />
      </ul>
      <div class="summary" aria-live="polite" aria-atomic="true">
        <span>Toplam ({{ cart.totalQuantity }} ürün)</span>
        <strong>{{ formatCartPrice(cart.totalPrice) }}</strong>
      </div>
    </template>

    <section v-else class="empty">
      <i class="pi pi-shopping-cart" aria-hidden="true"></i>
      <h2>Sepetin boş</h2>
      <NuxtLink to="/">Alışverişe devam et</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.cart {
  max-width: 1060px;
  margin: 0 auto;
  padding: 36px 24px 64px;
}

header,
.summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

h1 {
  margin: 0;
  font-size: 28px;
}

button {
  padding: 12px 0;
  border: 0;
  color: var(--yildiztek-action-text);
  background: transparent;
  text-decoration: underline;
  cursor: pointer;
}

ul,
.summary,
.empty {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  background: var(--yildiztek-surface);
}

ul {
  overflow: hidden;
}

.summary {
  padding: 20px;
  background: var(--yildiztek-orange-soft);
  font-weight: 600;
}

.summary strong {
  font-size: 22px;
}

.empty {
  padding: 56px 16px;
  text-align: center;
}

.empty i {
  color: var(--yildiztek-orange);
  font-size: 40px;
}

.empty a {
  display: inline-block;
  padding: 13px 22px;
  border-radius: 8px;
  background: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  font-weight: 700;
  text-decoration: none;
}

.empty a:hover {
  background: var(--yildiztek-orange-light);
}

@media (max-width: 760px) {
  .cart {
    padding: 20px 12px 40px;
  }
}
</style>
