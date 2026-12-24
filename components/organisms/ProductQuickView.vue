<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import CartSyncStatus from '~/components/organisms/CartSyncStatus.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import { catalogCategories } from '~/data/categories'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { MAX_CART_QUANTITY } from '~/types/cart'
import type { Product } from '~/types/catalog'

const props = defineProps<{
  product: Product | null
  stockLabel: string
  available: boolean
}>()
const emit = defineEmits<{ close: [] }>()

const cart = useCartStore()
const favorites = useFavoritesStore()
const ui = useUiStore()

const icon = computed(
  () => catalogCategories.find((item) => item.slug === props.product?.categorySlug)?.icon ?? 'pi-sparkles',
)
const favorite = computed(() => !!props.product && favorites.isFavorite(props.product.id))
const atLimit = computed(() =>
  cart.items.some((item) => item.productId === props.product?.id && item.quantity >= MAX_CART_QUANTITY),
)

const quantity = ref(1)
watch(
  () => props.product?.id,
  () => (quantity.value = 1),
)

async function addToCart() {
  if (!props.product || !(await cart.addProduct(props.product.id, quantity.value))) return
  quantity.value = 1
  emit('close')
  ui.openMiniCart()
}
</script>

<template>
  <Dialog
    :visible="!!product"
    modal
    dismissable-mask
    :draggable="false"
    header="Hızlı bakış"
    :style="{ width: 'min(720px, calc(100vw - 24px))' }"
    @update:visible="emit('close')"
  >
    <div v-if="product" class="quick-view">
      <div class="art">
        <AtomsProductThumbnail :key="product.id" :images="product.images">
          <CampaignArtwork :icon="icon" index="" variant="category" />
        </AtomsProductThumbnail>
      </div>
      <div class="info">
        <p class="brand">{{ product.brand }}</p>
        <h2>{{ product.name }}</h2>
        <p>{{ product.summary }}</p>
        <AtomsRatingScore :score="product.rating" :count="product.reviewCount" />
        <p class="price">
          <AtomsPriceTag :amount="product.price" />
          <AtomsPriceTag v-if="product.oldPrice" previous :amount="product.oldPrice" />
        </p>
        <AtomsStockLabel :label="stockLabel" />
        <QuantitySelector v-model="quantity" :disabled="!available || atLimit || cart.disabled" />
        <Button
          type="button"
          icon="pi pi-shopping-cart"
          label="Sepete Ekle"
          :disabled="!available || atLimit || cart.disabled"
          @click="addToCart"
        />
        <Button
          type="button"
          severity="secondary"
          outlined
          :icon="favorite ? 'pi pi-heart-fill' : 'pi pi-heart'"
          :label="favorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'"
          :disabled="favorites.busy"
          @click="favorites.toggle(product.id)"
        />
        <p v-if="atLimit" role="status">Bu ürün için {{ MAX_CART_QUANTITY }} adet sınırına ulaştınız.</p>
        <p v-if="favorites.error && favorites.failedId === product.id" role="alert">{{ favorites.error }}</p>
        <CartSyncStatus />
        <NuxtLink :to="`/urun/${product.id}`" @click="emit('close')">Ürün detayına git →</NuxtLink>
      </div>
    </div>
  </Dialog>
</template>

<style scoped>
.quick-view {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  color: var(--yildiztek-charcoal);
}

.art {
  height: 300px;
  align-self: start;
  overflow: hidden;
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  background: white;
}

.art :deep(.catalog-photo) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-wrap: anywhere;
}

h2,
p {
  margin: 0;
}

h2 {
  font-size: 1.2rem;
}

.brand {
  font-size: 0.75rem;
  font-weight: 750;
  text-transform: uppercase;
}

.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  font-size: 1.35rem;
  font-weight: 750;
}

.price del {
  font-size: 0.9rem;
  font-weight: 400;
}

.info > button:not(.p-button-outlined) {
  border-color: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
}

a {
  color: var(--yildiztek-action-text);
  font-weight: 600;
}

@media (max-width: 600px) {
  .quick-view {
    grid-template-columns: minmax(0, 1fr);
  }

  .art {
    height: 220px;
  }
}
</style>
