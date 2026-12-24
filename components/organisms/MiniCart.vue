<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'
import CartSyncStatus from '~/components/organisms/CartSyncStatus.vue'
import { sampleProducts } from '~/data/products'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { formatCartPrice } from '~/utils/formatCartPrice'

const cart = useCartStore()
const ui = useUiStore()
const products = new Map(sampleProducts.map((product) => [product.id, product]))
const rows = computed(() =>
  cart.items.flatMap(({ productId, quantity }) => {
    const product = products.get(productId)
    return product ? [{ product, quantity }] : []
  }),
)
</script>

<template>
  <Drawer v-model:visible="ui.miniCartOpen" position="right" header="Sepetim">
    <CartSyncStatus />
    <ul v-if="rows.length" aria-label="Sepetteki ürünler">
      <li v-for="{ product, quantity } in rows" :key="product.id">
        <div>
          <NuxtLink :to="`/urun/${product.id}`" @click="ui.miniCartOpen = false">
            {{ product.name }}
          </NuxtLink>
          <small>{{ quantity }} adet × {{ formatCartPrice(product.price) }}</small>
        </div>
        <Button
          type="button"
          icon="pi pi-trash"
          severity="secondary"
          text
          rounded
          :aria-label="`${product.name} ürününü sil`"
          :disabled="cart.disabled"
          @click="cart.removeProduct(product.id)"
        />
      </li>
    </ul>
    <p v-else-if="!cart.loading && !cart.loadFailed">Sepetin boş</p>

    <template #footer>
      <p class="total">
        <span>Toplam ({{ cart.totalQuantity }} ürün)</span>
        <strong>{{ formatCartPrice(cart.totalPrice) }}</strong>
      </p>
      <NuxtLink class="go-cart" to="/sepet" @click="ui.miniCartOpen = false">Sepete git</NuxtLink>
    </template>
  </Drawer>
</template>

<style scoped>
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 0;
  border-bottom: 1px solid var(--yildiztek-border);
}
li a {
  display: block;
  color: var(--yildiztek-action-text);
  font-weight: 600;
  text-decoration: none;
}
small {
  color: var(--yildiztek-text-muted);
}
.total {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.go-cart {
  display: block;
  padding: 14px;
  border-radius: 8px;
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
  font-weight: 700;
  text-align: center;
  text-decoration: none;
}
</style>
