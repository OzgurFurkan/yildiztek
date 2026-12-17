<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { sampleProducts } from '../data/products'

const props = defineProps({
  slug: {
    type: String,
    required: true,
  },
})

const categories = [
  {
    slug: 'robot-vacuum',
    name: 'Robot süpürgeler',
    description: 'Akıllı temizlik çözümleriyle evinde kendine daha fazla zaman ayır.',
    icon: 'pi-sparkles',
  },
  {
    slug: 'game-console',
    name: 'Oyun konsolları',
    description: 'Yeni nesil konsollar ve aksesuarlarla oyun dünyasına katıl.',
    icon: 'pi-play',
  },
  {
    slug: 'smartwatch',
    name: 'Akıllı saatler',
    description: 'Sağlık, hareket ve günlük planın tek bir yerde seninle.',
    icon: 'pi-stopwatch',
  },
  {
    slug: 'television',
    name: 'Televizyonlar',
    description: 'Film ve dizileri etkileyici görüntü kalitesiyle keşfet.',
    icon: 'pi-video',
  },
  {
    slug: 'coffee-machine',
    name: 'Kahve makineleri',
    description: 'Kahve ritüelini evinde, tam sevdiğin gibi hazırla.',
    icon: 'pi-sparkles',
  },
  {
    slug: 'stick-vacuum',
    name: 'Kablosuz süpürgeler',
    description: 'Hafif ve güçlü temizlikle evin her köşesine kolayca ulaş.',
    icon: 'pi-bolt',
  },
]

const selectedBrand = ref('all')
const selectedPrice = ref('all')
const sortOrder = ref('featured')

const category = computed(() => categories.find((item) => item.slug === props.slug))

const categoryProducts = computed(() =>
  sampleProducts.filter((product) => product.categorySlug === props.slug),
)

const availableBrands = computed(() =>
  [...new Set(categoryProducts.value.map((product) => product.brand))].sort((a, b) =>
    a.localeCompare(b, 'tr'),
  ),
)

const filteredProducts = computed(() => {
  const products = categoryProducts.value.filter((product) => {
    const matchesBrand = selectedBrand.value === 'all' || product.brand === selectedBrand.value
    const matchesPrice =
      selectedPrice.value === 'all' ||
      (selectedPrice.value === 'under-10000' && product.price < 10000) ||
      (selectedPrice.value === '10000-25000' && product.price >= 10000 && product.price <= 25000) ||
      (selectedPrice.value === 'over-25000' && product.price > 25000)

    return matchesBrand && matchesPrice
  })

  if (sortOrder.value === 'price-ascending') {
    return products.sort((a, b) => a.price - b.price)
  }

  if (sortOrder.value === 'price-descending') {
    return products.sort((a, b) => b.price - a.price)
  }

  if (sortOrder.value === 'rating') {
    return products.sort((a, b) => b.rating - a.rating)
  }

  return products
})

const formatPrice = (price) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(price)

function resetFilters() {
  selectedBrand.value = 'all'
  selectedPrice.value = 'all'
  sortOrder.value = 'featured'
}
</script>

<template>
  <main class="category-page">
    <div v-if="category" class="category-container">
      <nav class="breadcrumbs" aria-label="İçerik yolu">
        <RouterLink to="/">Ana Sayfa</RouterLink>
        <i class="pi pi-angle-right" aria-hidden="true"></i>
        <span>Kategoriler</span>
        <i class="pi pi-angle-right" aria-hidden="true"></i>
        <span aria-current="page">{{ category.name }}</span>
      </nav>

      <header class="category-heading">
        <div class="category-icon"><i class="pi" :class="category.icon" aria-hidden="true"></i></div>
        <div>
          <p class="category-kicker">YILDIZTEK KATEGORİLERİ</p>
          <h1>{{ category.name }}</h1>
          <p class="category-description">{{ category.description }}</p>
        </div>
      </header>

      <section class="catalog-section" aria-labelledby="catalog-heading">
        <div class="catalog-heading-row">
          <div>
            <h2 id="catalog-heading">{{ category.name }} ürünleri</h2>
            <p>{{ filteredProducts.length }} ürün listeleniyor</p>
          </div>
          <button class="reset-button" type="button" @click="resetFilters">
            <i class="pi pi-filter-slash" aria-hidden="true"></i>
            Filtreleri temizle
          </button>
        </div>

        <div class="catalog-toolbar" aria-label="Ürün filtreleri ve sıralama">
          <label class="filter-control">
            <span>Marka</span>
            <select v-model="selectedBrand" aria-label="Markaya göre filtrele">
              <option value="all">Tüm markalar</option>
              <option v-for="brand in availableBrands" :key="brand" :value="brand">{{ brand }}</option>
            </select>
          </label>

          <label class="filter-control">
            <span>Fiyat aralığı</span>
            <select v-model="selectedPrice" aria-label="Fiyata göre filtrele">
              <option value="all">Tüm fiyatlar</option>
              <option value="under-10000">10.000 TL altı</option>
              <option value="10000-25000">10.000 - 25.000 TL</option>
              <option value="over-25000">25.000 TL üzeri</option>
            </select>
          </label>

          <label class="filter-control sort-control">
            <span>Sırala</span>
            <select v-model="sortOrder" aria-label="Ürünleri sırala">
              <option value="featured">Önerilen sıralama</option>
              <option value="price-ascending">Fiyat: artan</option>
              <option value="price-descending">Fiyat: azalan</option>
              <option value="rating">En yüksek puan</option>
            </select>
          </label>
        </div>

        <div v-if="filteredProducts.length" class="product-grid">
          <article v-for="product in filteredProducts" :key="product.id" class="product-card">
            <div class="product-visual" :class="`visual-${product.colorway}`">
              <span class="product-badge">{{ product.badge }}</span>
              <img :src="product.image" :alt="product.name" />
              <button class="favorite-button" type="button" :aria-label="`${product.name} favorilere ekle`">
                <i class="pi pi-heart" aria-hidden="true"></i>
              </button>
            </div>

            <div class="product-content">
              <span class="product-brand">{{ product.brand }}</span>
              <h3>{{ product.name }}</h3>
              <p class="product-summary">{{ product.summary }}</p>
              <div class="product-rating" :aria-label="`${product.rating} üzerinden 5 yıldız, ${product.reviewCount} değerlendirme`">
                <i class="pi pi-star-fill" aria-hidden="true"></i>
                <strong>{{ product.rating.toLocaleString('tr-TR') }}</strong>
                <span>({{ product.reviewCount }})</span>
              </div>
              <div class="product-price">
                <span>{{ formatPrice(product.price) }}</span>
                <del v-if="product.oldPrice">{{ formatPrice(product.oldPrice) }}</del>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state" role="status">
          <i class="pi pi-search" aria-hidden="true"></i>
          <h3>Bu filtrelerle ürün bulunamadı</h3>
          <p>Farklı bir marka veya fiyat aralığı seçebilirsin.</p>
          <button type="button" @click="resetFilters">Filtreleri temizle</button>
        </div>
      </section>
    </div>

    <div v-else class="category-not-found">
      <i class="pi pi-map-marker" aria-hidden="true"></i>
      <h1>Kategori bulunamadı</h1>
      <p>Aradığın kategori mevcut değil veya bağlantı değişmiş olabilir.</p>
      <RouterLink to="/">Ana sayfaya dön</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.category-page {
  min-height: calc(100vh - 180px);
  padding: 27px 24px 70px;
  color: #2d2a27;
  background: #faf9f7;
}

.category-container {
  width: min(100%, 1240px);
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

.category-heading {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 27px 30px;
  border: 1px solid #eee8e2;
  border-radius: 8px;
  background: linear-gradient(110deg, #fff 0%, #fff8f2 100%);
}

.category-icon {
  display: grid;
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 15px;
  color: #e9680d;
  background: #fff0e4;
}

.category-icon i {
  font-size: 24px;
}

.category-kicker {
  margin: 0 0 5px;
  color: #95877c;
  font-size: 10px;
  font-weight: 750;
}

.category-heading h1 {
  margin: 0;
  color: #292725;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 740;
  line-height: 1.2;
}

.category-description {
  margin: 7px 0 0;
  color: #706963;
  font-size: 13px;
}

.catalog-section {
  margin-top: 37px;
}

.catalog-heading-row {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 17px;
}

.catalog-heading-row h2 {
  margin: 0;
  color: #302d2a;
  font-size: 20px;
  font-weight: 710;
}

.catalog-heading-row p {
  margin: 5px 0 0;
  color: #817a73;
  font-size: 11px;
}

.reset-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 0;
  border: 0;
  color: #a64e12;
  background: transparent;
  font-size: 11px;
  font-weight: 650;
  cursor: pointer;
}

.reset-button:hover {
  color: #e9680d;
}

.catalog-toolbar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
  padding: 14px;
  border: 1px solid #eae5df;
  border-radius: 7px;
  background: #fff;
}

.filter-control {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
  color: #746d66;
  font-size: 10px;
  font-weight: 650;
}

.filter-control select {
  width: 100%;
  min-height: 39px;
  padding: 0 32px 0 11px;
  border: 1px solid #e3ded8;
  border-radius: 5px;
  color: #38332f;
  background-color: #fff;
  font: inherit;
  font-size: 12px;
}

.filter-control select:focus-visible {
  outline: 2px solid rgb(249 115 22 / 45%);
  outline-offset: 1px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.product-card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e9e5e0;
  border-radius: 7px;
  background: #fff;
  transition:
    border-color 170ms ease,
    box-shadow 170ms ease,
    transform 170ms ease;
}

.product-card:hover {
  transform: translateY(-3px);
  border-color: rgb(249 115 22 / 45%);
  box-shadow: 0 12px 25px rgb(48 39 30 / 8%);
}

.product-visual {
  position: relative;
  display: grid;
  height: 220px;
  place-items: center;
  overflow: hidden;
  background: linear-gradient(140deg, #fff8f1, #f8ece0);
}

.product-visual.visual-cool {
  background: linear-gradient(140deg, #f8f8f6, #e8ebe8);
}

.product-visual img {
  width: 88%;
  height: 88%;
  object-fit: contain;
}

.product-badge {
  position: absolute;
  z-index: 1;
  top: 12px;
  left: 12px;
  padding: 5px 8px;
  border-radius: 3px;
  color: #a34a10;
  background: #fff;
  font-size: 9px;
  font-weight: 750;
}

.favorite-button {
  position: absolute;
  z-index: 1;
  top: 9px;
  right: 10px;
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border: 1px solid rgb(55 47 40 / 10%);
  border-radius: 50%;
  color: #615950;
  background: rgb(255 255 255 / 90%);
  cursor: pointer;
  transition:
    color 150ms ease,
    border-color 150ms ease;
}

.favorite-button:hover {
  border-color: #f97316;
  color: #f97316;
}

.product-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 15px 16px 16px;
}

.product-brand {
  color: #93887e;
  font-size: 9px;
  font-weight: 750;
  text-transform: uppercase;
}

.product-content h3 {
  min-height: 42px;
  margin: 6px 0 0;
  color: #302d2a;
  font-size: 14px;
  font-weight: 690;
  line-height: 1.45;
}

.product-summary {
  min-height: 31px;
  margin: 5px 0 11px;
  color: #827a73;
  font-size: 10px;
  line-height: 1.5;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: auto;
  color: #766e66;
  font-size: 10px;
}

.product-rating i {
  color: #f39b27;
  font-size: 10px;
}

.product-rating strong {
  color: #403b36;
  font-weight: 700;
}

.product-rating span {
  color: #938b83;
}

.product-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid #f0edea;
}

.product-price > span {
  color: #292725;
  font-size: 17px;
  font-weight: 750;
}

.product-price del {
  color: #9c948c;
  font-size: 10px;
}

.empty-state,
.category-not-found {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  border: 1px solid #eae5df;
  border-radius: 8px;
  background: #fff;
  text-align: center;
}

.empty-state > i,
.category-not-found > i {
  color: #f97316;
  font-size: 27px;
}

.empty-state h3,
.category-not-found h1 {
  margin: 15px 0 5px;
  color: #302d2a;
  font-size: 18px;
}

.empty-state p,
.category-not-found p {
  margin: 0;
  color: #817a73;
  font-size: 12px;
}

.empty-state button,
.category-not-found a {
  margin-top: 16px;
  padding: 9px 13px;
  border: 0;
  border-radius: 4px;
  color: #fff;
  background: #f97316;
  font-size: 11px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.category-not-found {
  width: min(100%, 600px);
  min-height: 360px;
  margin: 45px auto;
}

@media (max-width: 900px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .category-page {
    padding: 20px 14px 45px;
  }

  .category-heading {
    align-items: flex-start;
    gap: 12px;
    padding: 19px 16px;
  }

  .category-icon {
    width: 44px;
    height: 44px;
    border-radius: 11px;
  }

  .category-icon i {
    font-size: 19px;
  }

  .category-description {
    font-size: 11px;
    line-height: 1.5;
  }

  .catalog-section {
    margin-top: 28px;
  }

  .catalog-toolbar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    padding: 10px;
  }

  .sort-control {
    grid-column: 1 / -1;
  }

  .product-grid {
    gap: 10px;
  }

  .product-visual {
    height: 155px;
  }

  .product-content {
    padding: 12px 11px;
  }

  .product-content h3 {
    min-height: 56px;
    font-size: 12px;
  }

  .product-summary {
    min-height: 38px;
    font-size: 9px;
  }

  .product-price > span {
    font-size: 14px;
  }

  .catalog-heading-row h2 {
    font-size: 17px;
  }

  .reset-button {
    font-size: 10px;
  }
}
</style>