<script setup lang="ts">
import { computed, ref } from 'vue'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import CartSyncStatus from '~/components/organisms/CartSyncStatus.vue'
import FavoriteStatus from '~/components/organisms/FavoriteStatus.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import VariantSelector from '~/components/molecules/VariantSelector.vue'
import SimilarProducts from '~/components/organisms/SimilarProducts.vue'
import ProductReviews from '~/components/organisms/ProductReviews.vue'
import { useProductReviews } from '~/composables/useReviews'
import { catalogCategories } from '~/data/categories'
import type { Product, ProductVariants } from '~/types/catalog'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { MAX_CART_QUANTITY } from '~/types/cart'

const cart = useCartStore()
const favorites = useFavoritesStore()
const ui = useUiStore()

const props = defineProps<{
  product: Product
  variants: ProductVariants | null
}>()

const { availability, label, failed, retry } = useAvailability(() => [props.product.id])

// One instance for the summary at the top and the list below, so reviews are fetched once.
const reviewList = useProductReviews(props.product.id)
const { reviews, average, pending: reviewsPending, error: reviewsError } = reviewList

const favorite = computed(() => favorites.isFavorite(props.product.id))

const quantity = ref(1)

async function addToCart() {
  if (!(await cart.addProduct(props.product.id, quantity.value))) return
  quantity.value = 1
  ui.openMiniCart()
}

const atLimit = computed(() =>
  cart.items.some((item) => item.productId === props.product.id && item.quantity >= MAX_CART_QUANTITY),
)

const category = computed(() =>
  catalogCategories.find((item) => item.slug === props.product.categorySlug),
)

const features = computed(() =>
  props.product.summary
    .split(' · ')
    .map((feature) => feature.trim())
    .filter(Boolean),
)

</script>

<template>
  <main class="product-detail-page">
    <div class="product-detail-container">
      <nav class="breadcrumbs" aria-label="İçerik yolu">
        <NuxtLink to="/">Ana Sayfa</NuxtLink>
        <AtomsBreadcrumbSeparator />
        <NuxtLink v-if="category" :to="`/kategori/${category.slug}`">{{ category.name }}</NuxtLink>
        <span v-else>Kategoriler</span>
        <AtomsBreadcrumbSeparator />
        <span aria-current="page">{{ product.name }}</span>
      </nav>

      <section class="product-detail" :aria-labelledby="`product-${product.id}`">
        <div class="product-visual" :class="`visual-${product.colorway}`">
          <AtomsProductBadge :label="product.badge" />
          <OrganismsProductGallery :key="product.id" :images="product.images">
            <CampaignArtwork :icon="category?.icon ?? 'pi-sparkles'" index="ÜRÜN" variant="category" />
          </OrganismsProductGallery>
        </div>

        <div class="product-information">
          <p class="product-brand">{{ product.brand }}</p>
          <h1 :id="`product-${product.id}`">{{ product.name }}</h1>

          <p class="review-summary" role="status">
            <template v-if="reviewsPending">Değerlendirmeler yükleniyor…</template>
            <template v-else-if="reviewsError">Değerlendirmeler yüklenemedi.</template>
            <template v-else-if="reviews.length">
              <AtomsReviewStars :rating="average" />
              <strong>{{ average.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) }}</strong>
              · {{ reviews.length }} değerlendirme
            </template>
            <template v-else>Henüz değerlendirme yok</template>
          </p>

          <div class="product-price">
            <AtomsPriceTag :amount="product.price" />
            <AtomsPriceTag v-if="product.oldPrice" previous :amount="product.oldPrice" />
          </div>

          <VariantSelector v-if="variants" :variants="variants" :current-id="product.id" />

          <AtomsStockLabel :label="label(product.id)" />
          <button v-if="failed" type="button" @click="retry">Stoku tekrar kontrol et</button>
          <QuantitySelector
            v-model="quantity"
            class="detail-quantity"
            :disabled="availability[product.id] !== true || atLimit || cart.disabled"
          />
          <Button
            class="add-to-cart"
            type="button"
            icon="pi pi-shopping-cart"
            label="Sepete Ekle"
            :disabled="availability[product.id] !== true || atLimit || cart.disabled"
            @click="addToCart"
          />
          <Button
            class="add-favorite"
            type="button"
            severity="secondary"
            outlined
            :icon="favorite ? 'pi pi-heart-fill' : 'pi pi-heart'"
            :label="favorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'"
            :disabled="favorites.busy"
            @click="favorites.toggle(product.id)"
          />
          <CartSyncStatus />
          <FavoriteStatus />
          <p v-if="atLimit" role="status">
            Bu ürün için {{ MAX_CART_QUANTITY }} adet sınırına ulaştınız.
          </p>

          <p v-if="product.priceSource && product.priceCheckedAt" class="source-note">
            <a :href="product.priceSource" target="_blank" rel="noopener noreferrer">Fiyat kaynağı</a>
            · {{ product.priceCheckedAt }} tarihinde kontrol edildi. Satıcı fiyatı değişebilir.
          </p>

          <section class="features" aria-labelledby="features-heading">
            <h2 id="features-heading">Ürün özellikleri</h2>
            <ul>
              <li v-for="feature in features" :key="feature">
                <i class="pi pi-check" aria-hidden="true"></i>
                <span>{{ feature }}</span>
              </li>
            </ul>
            <a class="source-note" :href="product.specSource" target="_blank" rel="noopener noreferrer">
              Üreticinin teknik bilgileri
            </a>
          </section>

          <p v-if="category" class="category-note">
            <i class="pi pi-tag" aria-hidden="true"></i>
            {{ category.name }} kategorisinde
          </p>
        </div>
      </section>

      <ProductReviews :key="product.id" :list="reviewList" />

      <SimilarProducts
        :key="product.id"
        :product="product"
        :excluded-ids="variants?.options.map((option) => option.id) ?? []"
      />
    </div>
  </main>
</template>

<style scoped>
.product-detail-page {
  min-height: calc(100vh - 180px);
  padding: 27px 24px 70px;
  color: #2d2a27;
  background: #faf9f7;
}

.product-detail-container {
  width: min(100%, 1120px);
  margin-inline: auto;
}

.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  margin-bottom: 27px;
  color: #89827b;
  font-size: 11px;
}

.breadcrumbs a {
  color: #6b625a;
  text-decoration: none;
}

.breadcrumbs a:hover {
  color: #e9680d;
}

.breadcrumbs i {
  color: #bbb3ab;
  font-size: 9px;
}

.breadcrumbs [aria-current='page'] {
  color: #39332e;
  font-weight: 650;
}

.product-detail {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
  overflow: hidden;
  border: 1px solid #e9e5e0;
  border-radius: 9px;
  background: #fff;
  box-shadow: 0 12px 35px rgb(48 39 30 / 6%);
}

.product-visual {
  position: relative;
  display: grid;
  min-height: 470px;
  place-items: center;
  overflow: hidden;
  background: linear-gradient(140deg, #fff8f1, #f8ece0);
}

.product-visual.visual-cool {
  background: linear-gradient(140deg, #f8f8f6, #e8ebe8);
}

.product-badge {
  position: absolute;
  z-index: 1;
  top: 20px;
  left: 20px;
  padding: 6px 10px;
  border-radius: 3px;
  color: #a34a10;
  background: #fff;
  font-size: 10px;
  font-weight: 750;
}

.product-information {
  align-self: center;
  padding: 42px clamp(28px, 5vw, 58px);
}

.product-brand {
  margin: 0 0 8px;
  color: #93887e;
  font-size: 11px;
  font-weight: 750;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  color: #292725;
  font-size: 34px;
  font-weight: 740;
  line-height: 1.18;
}

.review-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin: 17px 0 0;
  color: #766e66;
  font-size: 12px;
}

.product-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 12px;
  margin-top: 25px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0edea;
}

.product-price > span {
  color: #292725;
  font-size: 30px;
  font-weight: 750;
}

.product-price del {
  color: #9c948c;
  font-size: 14px;
}

.detail-quantity {
  margin-top: 18px;
}

.add-to-cart {
  margin-top: 18px;
  border-color: var(--yildiztek-orange);
  background: var(--yildiztek-orange);
  color: #272625;
}

.add-favorite {
  margin: 18px 0 0 10px;
}

.source-note {
  display: block;
  margin: 14px 0 0;
  font-size: 13px;
  color: var(--yildiztek-nav-text);
}

.source-note a {
  color: inherit;
}

.features {
  margin-top: 22px;
}

.features h2 {
  margin: 0;
  color: #302d2a;
  font-size: 15px;
  font-weight: 710;
}

.features ul {
  display: grid;
  gap: 12px;
  margin: 14px 0 0;
  padding: 0;
  color: #625c56;
  font-size: 13px;
  list-style: none;
}

.features li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}

.features li i {
  margin-top: 2px;
  color: #e9680d;
  font-size: 12px;
}

.category-note {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 25px 0 0;
  color: #887e74;
  font-size: 11px;
}

.category-note i {
  color: #e9680d;
}

@media (max-width: 760px) {
  .product-detail {
    grid-template-columns: 1fr;
  }

  .product-visual {
    min-height: 390px;
  }

  .product-information {
    padding: 32px;
  }
}

@media (max-width: 520px) {
  .product-detail-page {
    padding: 20px 14px 45px;
  }

  .product-visual {
    min-height: 300px;
  }

  .product-information {
    padding: 24px 20px 28px;
  }

  h1 {
    font-size: 26px;
  }

  .product-price > span {
    font-size: 25px;
  }
}
</style>
