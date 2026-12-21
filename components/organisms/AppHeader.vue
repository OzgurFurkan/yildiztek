<script setup lang="ts">
import { ref, watch } from 'vue'
import CategoryNavigation from '~/components/molecules/CategoryNavigation.vue'
import { useCartStore } from '~/stores/cart'
import type { ApiResponse } from '~/types/api'
import type { Product } from '~/types/catalog'

type Suggestion = Pick<Product, 'id' | 'name' | 'brand'> & { href: string }

const cart = useCartStore()
const route = useRoute()
const searchQuery = ref('')

const suggestionTerm = ref('')
const { data: suggestions, refresh, clear } = useApiFetch<ApiResponse<Suggestion[]>>(
  '/search/suggestions',
  {
    query: { q: suggestionTerm },
    server: false,
    immediate: false,
    watch: false,
    retry: 0,
    timeout: 4000,
  },
)

watch(suggestionTerm, (term, _, onCleanup) => {
  clear()
  if (term.length < 2) return

  const timer = setTimeout(() => void refresh(), 250)
  onCleanup(() => clearTimeout(timer))
})

watch(
  () => route.query.q,
  (value) => {
    suggestionTerm.value = ''
    searchQuery.value = typeof value === 'string' ? value.trim() : ''
  },
  { immediate: true },
)

function submitSearch() {
  suggestionTerm.value = ''
  const q = searchQuery.value.trim()
  if (!q) return

  searchQuery.value = q
  return navigateTo({ path: '/arama', query: { q } })
}
</script>

<template>
  <header class="site-header">
    <div class="utility-bar">
      <div class="header-container utility-content">
        <p>Teknolojide iyi seçim, <strong>Yıldıztek'te.</strong></p>
        <nav class="utility-links" aria-label="Yardım bağlantıları">
          <a href="#magazalar">Mağazalarımız</a>
          <a href="#yardim">Yardım</a>
          <a href="#siparisler">Sipariş Takibi</a>
        </nav>
      </div>
    </div>

    <div class="main-bar">
      <div class="header-container main-content">
        <NuxtLink class="brand" to="/" aria-label="Yıldıztek ana sayfa">
          <i class="pi pi-star-fill brand-star" aria-hidden="true"></i>
          <span class="brand-word"><span class="brand-yildiz">yıldız</span><span class="brand-tek">tek</span></span>
        </NuxtLink>

        <form class="search-form" role="search" @submit.prevent="submitSearch">
          <InputText
            v-model="searchQuery"
            class="search-input"
            list="product-suggestions"
            autocomplete="off"
            @update:model-value="suggestionTerm = $event?.trim() ?? ''"
            aria-label="Ürün ara"
            placeholder="Hangi teknolojiyi arıyorsunuz?"
          />
          <datalist id="product-suggestions">
            <option v-for="item in suggestions?.data" :key="item.id" :value="item.name" />
          </datalist>
          <Button class="search-button" type="submit" aria-label="Ara">
            <i class="pi pi-search" aria-hidden="true"></i>
            <span>Ara</span>
          </Button>
        </form>

        <div class="user-actions">
          <Button class="action-button account-button" text aria-label="Hesabım">
            <i class="pi pi-user" aria-hidden="true"></i>
            <span class="action-label">Hesabım</span>
          </Button>
          <NuxtLink class="action-button cart-button" to="/sepet" :aria-label="`Sepetim, ${cart.totalQuantity} ürün`">
            <span class="cart-icon-wrap">
              <i class="pi pi-shopping-cart" aria-hidden="true"></i>
              <span class="cart-count" aria-live="polite">{{ cart.totalQuantity }}</span>
            </span>
            <span class="action-label">Sepetim</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <CategoryNavigation />
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: 2;
  color: var(--yildiztek-text);
  background: var(--yildiztek-surface);
  box-shadow: 0 3px 14px rgb(35 31 29 / 7%);
}

.header-container {
  width: min(100% - 48px, 1240px);
  margin-inline: auto;
}

.utility-bar {
  color: var(--yildiztek-text-on-dark);
  background: var(--yildiztek-charcoal);
  font-size: 12px;
}

.utility-content,
.utility-links,
.main-content,
.user-actions {
  display: flex;
  align-items: center;
}

.utility-content {
  min-height: 34px;
  justify-content: space-between;
}

.utility-content p {
  margin: 0;
  color: var(--yildiztek-text-subtle-on-dark);
}

.utility-content strong {
  color: var(--yildiztek-surface);
  font-weight: 650;
}

.utility-links {
  gap: 25px;
}

.utility-links a {
  color: inherit;
  text-decoration: none;
}

.utility-links a:hover {
  color: var(--yildiztek-orange-light);
}

.main-bar {
  border-bottom: 1px solid var(--yildiztek-border);
}

.main-content {
  min-height: 92px;
  gap: 38px;
}

.brand {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  color: inherit;
  text-decoration: none;
}

.brand-star {
  color: var(--yildiztek-orange);
  font-size: 28px;
  transform: rotate(-9deg);
}

.brand-word {
  font-size: 30px;
  font-weight: 760;
  line-height: 1;
  letter-spacing: 0;
}

.brand-yildiz {
  color: #303030;
}

.brand-tek {
  color: var(--yildiztek-orange);
}

.search-form {
  display: flex;
  flex: 1;
  min-width: 100px;
  height: 46px;
  overflow: hidden;
  border: 1px solid var(--yildiztek-control-border);
  border-radius: 6px;
  background: var(--yildiztek-surface);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.search-form:focus-within {
  border-color: var(--yildiztek-orange);
  box-shadow: 0 0 0 3px rgb(249 115 22 / 12%);
}

.search-input {
  width: 100%;
  min-width: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  font-size: 14px;
}

.search-input:focus {
  outline: 0;
  box-shadow: none;
}

.search-button {
  flex: 0 0 auto;
  gap: 8px;
  padding-inline: 21px;
  border: 0;
  border-radius: 0;
  color: var(--yildiztek-surface);
  background: var(--yildiztek-orange);
  font-weight: 650;
}

.search-button:hover {
  border-color: var(--yildiztek-orange-hover);
  background: var(--yildiztek-orange-hover);
}

.user-actions {
  flex: 0 0 auto;
  gap: 10px;
}

.action-button {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 68px;
  padding: 5px 8px;
  color: var(--yildiztek-action-text);
}

.action-button > i,
.cart-icon-wrap > i {
  font-size: 20px;
}

.action-button:hover {
  color: var(--yildiztek-orange-hover);
  background: var(--yildiztek-orange-soft);
}

.action-label {
  font-size: 11px;
  font-weight: 600;
}

.cart-button {
  align-items: center;
  border-radius: 6px;
  text-decoration: none;
}

.cart-icon-wrap {
  position: relative;
  display: inline-flex;
}

.cart-count {
  position: absolute;
  top: -8px;
  right: -11px;
  display: grid;
  min-width: 17px;
  height: 17px;
  place-items: center;
  border: 2px solid var(--yildiztek-surface);
  border-radius: 999px;
  color: var(--yildiztek-surface);
  background: var(--yildiztek-orange);
  font-size: 9px;
  font-weight: 700;
}

@media (max-width: 760px) {
  .header-container {
    width: min(100% - 32px, 1240px);
  }

  .main-content {
    min-height: auto;
    flex-wrap: wrap;
    gap: 15px 18px;
    padding-block: 16px;
  }

  .brand-word {
    font-size: 27px;
  }

  .brand-star {
    font-size: 25px;
  }

  .user-actions {
    gap: 2px;
    margin-left: auto;
  }

  .action-button {
    min-width: 42px;
    padding-inline: 7px;
  }

  .action-label {
    font-size: 10px;
  }

  .search-form {
    order: 1;
    flex-basis: 100%;
    height: 44px;
  }

  .search-button {
    padding-inline: 17px;
  }
}

@media (max-width: 520px) {
  .utility-content {
    justify-content: center;
  }

  .utility-links {
    display: none;
  }

  .utility-content p {
    min-height: 32px;
    display: flex;
    align-items: center;
  }
}
</style>