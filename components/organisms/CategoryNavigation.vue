<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, onUnmounted, ref, watch } from 'vue'
import { useCatalogStore } from '~/stores/catalog'
import CategoryMenuDetails from '~/components/molecules/CategoryMenuDetails.vue'
import type { CategorySlug } from '~/types/catalog'

const groupNames = {
  mobile: 'Telefon ve Saat',
  gaming: 'Bilgisayar ve Oyun',
  media: 'TV ve Ses',
  home: 'Ev ve Yaşam',
}

type Group = keyof typeof groupNames

const membership: Record<CategorySlug, Group> = {
  phones: 'mobile',
  smartwatch: 'mobile',
  laptops: 'gaming',
  monitors: 'gaming',
  'game-console': 'gaming',
  television: 'media',
  headphones: 'media',
  'robot-vacuum': 'home',
  'stick-vacuum': 'home',
  'coffee-machine': 'home',
}

const catalogStore = useCatalogStore()
const status = computed(() => catalogStore.categoriesStatus)
const categories = computed(() => catalogStore.categories)
onServerPrefetch(() => catalogStore.loadCategories())
const groups = computed(() => Object.entries(groupNames).map(([id, name]) => ({
  id,
  name,
  categories: categories.value.filter((category) => category?.name && membership[category.slug] === id),
})).filter((group) => group.categories.length))

const route = useRoute()
const navigation = ref<HTMLElement | null>(null)
const panel = ref<HTMLDialogElement | null>(null)
const activeGroup = ref<string | null>(null)

const activeCategory = ref<CategorySlug | null>(null)
let hoverTimer: ReturnType<typeof setTimeout> | undefined

function cancelPending(): void {
  clearTimeout(hoverTimer)
}

function desktopHover(event: MouseEvent): boolean {
  return event instanceof PointerEvent && event.pointerType === 'mouse' && window.matchMedia('(min-width: 961px) and (hover: hover)').matches
}

function hoverGroup(event: MouseEvent, id: string): void {
  if (!desktopHover(event) || panel.value?.open) return
  cancelPending()
  activeGroup.value = id
}

function leaveMenu(event: MouseEvent): void {
  if (!desktopHover(event)) return
  cancelPending()
  hoverTimer = setTimeout(() => { activeGroup.value = null }, 180)
}

function hoverCategory(event: MouseEvent, slug: CategorySlug): void {
  if (!desktopHover(event)) return
  cancelPending()
  if (!activeCategory.value) {
    activeCategory.value = slug
  } else {
    // Ignore rows crossed briefly on the way to the adjacent details.
    hoverTimer = setTimeout(() => { activeCategory.value = slug }, 160)
  }
}

function toggleGroup(event: MouseEvent, id: string): void {
  cancelPending()
  activeGroup.value = activeGroup.value === id && !desktopHover(event) ? null : id
}

function toggleCategory(event: MouseEvent, slug: CategorySlug): void {
  cancelPending()
  activeCategory.value = activeCategory.value === slug && !desktopHover(event) ? null : slug
}

function resetPanel(): void {
  cancelPending()
  activeCategory.value = null
}

function openPanel(): void {
  resetPanel()
  activeGroup.value = null
  panel.value?.showModal()
}

function closeMenus(): void {
  resetPanel()
  activeGroup.value = null
  panel.value?.close()
}

function dismissOutside(event: Event): void {
  if (event.target instanceof Node && !navigation.value?.contains(event.target)) {
    activeGroup.value = null
  }
}

function closeDropdown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  cancelPending()
  if (!activeGroup.value) return
  navigation.value?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
  activeGroup.value = null
}

watch([activeGroup, activeCategory], ([group, category]) => {
  if (group || category) catalogStore.loadMenu()
})

watch(() => route.fullPath, closeMenus)

onMounted(() => {
  // Client-only pages, and static pages built without the API, load here.
  void catalogStore.loadCategories(true)
  document.addEventListener('keydown', closeDropdown)
  document.addEventListener('pointerdown', dismissOutside)
  document.addEventListener('focusin', dismissOutside)
})

onUnmounted(() => {
  cancelPending()
  document.removeEventListener('keydown', closeDropdown)
  document.removeEventListener('pointerdown', dismissOutside)
  document.removeEventListener('focusin', dismissOutside)
})
</script>

<template>
  <nav ref="navigation" class="category-bar" aria-label="Ürün kategorileri" @pointerenter="cancelPending" @pointerleave="leaveMenu">
    <div class="category-content">
      <span v-if="status === 'idle' || status === 'pending'" role="status">Kategoriler yükleniyor…</span>
      <span v-else-if="!groups.length" role="alert">
        Kategorilere ulaşılamadı.
        <button type="button" @click="catalogStore.loadCategories(true)">Tekrar dene</button>
      </span>
      <button
        v-else
        type="button"
        class="all-categories"
        aria-haspopup="dialog"
        aria-controls="category-panel"
        aria-label="Tüm Kategoriler"
        @click="openPanel"
      >
        <i class="pi pi-bars" aria-hidden="true"></i>
        <span>Tüm Kategoriler</span>
      </button>
      <div class="category-links">
        <div v-for="group in groups" :key="group.id" class="group">
          <button
            type="button"
            class="group-toggle"
            :aria-expanded="activeGroup === group.id"
            :aria-controls="`group-${group.id}`"
            @pointerenter="hoverGroup($event, group.id)"
            @click="toggleGroup($event, group.id)"
          >
            {{ group.name }}
            <i class="pi pi-chevron-down" aria-hidden="true"></i>
          </button>
          <CategoryMenuDetails
            v-if="activeGroup === group.id"
            :id="`group-${group.id}`"
            class="dropdown"
            :categories="group.categories"
            :catalog="catalogStore.menu"
            @retry="catalogStore.loadMenu(true)"
            @pointerenter="cancelPending"
            @select="closeMenus"
          />
        </div>
      </div>
    </div>

    <dialog id="category-panel" ref="panel" aria-labelledby="panel-heading" @click.self="closeMenus" @close="resetPanel">
      <div class="panel-body">
        <header>
          <h2 id="panel-heading">Tüm Kategoriler</h2>
          <button type="button" aria-label="Kategorileri kapat" @click="closeMenus">
            <i class="pi pi-times" aria-hidden="true"></i>
          </button>
        </header>
        <div class="panel-list">
          <section v-for="group in groups" :key="group.id">
            <h3>{{ group.name }}</h3>
            <div v-for="category in group.categories" :key="category.slug" class="category-row">
              <div
                class="category-entry"
                :class="{ selected: activeCategory === category.slug }"
                @pointerenter="hoverCategory($event, category.slug)"
              >
                <NuxtLink :to="`/kategori/${category.slug}`" @click="closeMenus">
                  <i class="pi" :class="category.icon" aria-hidden="true"></i>
                  {{ category.name }}
                </NuxtLink>
                <button
                  type="button"
                  class="detail-toggle"
                  :aria-label="`${category.name} detayları`"
                  :aria-expanded="activeCategory === category.slug"
                  :aria-controls="`details-${category.slug}`"
                  @click="toggleCategory($event, category.slug)"
                >
                  <i class="pi pi-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
              <CategoryMenuDetails
                v-if="activeCategory === category.slug"
                :id="`details-${category.slug}`"
                class="panel-detail"
                :categories="[category]"
                :catalog="catalogStore.menu"
                @retry="catalogStore.loadMenu(true)"
                @pointerenter="cancelPending"
                @select="closeMenus"
              />
            </div>
          </section>
        </div>
      </div>
    </dialog>
  </nav>
</template>

<style scoped>
.category-bar {
  position: relative;
  border-bottom: 3px solid var(--yildiztek-orange);
  font-size: 13px;
  color: var(--yildiztek-nav-text);
}

.category-content,
.category-links,
button,
a,
header {
  display: flex;
  align-items: center;
}

.category-content {
  width: min(100% - 48px, 1240px);
  margin-inline: auto;
  gap: 27px;
}

.category-links {
  gap: 27px;
}

button {
  min-height: 48px;
  gap: 9px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
}

.all-categories {
  flex: none;
  color: var(--yildiztek-orange-deep);
  font-weight: 700;
}

.group {
  flex: none;
}

.group-toggle i,
.pi-chevron-right {
  font-size: 11px;
}

.group-toggle[aria-expanded="true"] i {
  transform: rotate(180deg);
}

button:hover,
button[aria-expanded="true"] {
  color: var(--yildiztek-orange-hover);
}

.dropdown {
  position: absolute;
  top: 100%;
  inset-inline: 0;
  margin-inline: auto;
  width: min(100%, 1120px);
  max-height: 65dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  z-index: 1;
  border-top: 3px solid var(--yildiztek-orange);
  border-radius: 0 0 10px 10px;
  background: var(--yildiztek-surface);
  box-shadow: 0 10px 24px rgb(35 31 29 / 14%);
}

a {
  min-height: 46px;
  padding: 10px 12px;
  gap: 13px;
  border-radius: 7px;
  color: inherit;
  font-size: 14px;
  text-decoration: none;
}

a i:first-child {
  color: var(--yildiztek-orange-deep);
  font-size: 18px;
}

a:hover,
a:focus-visible,
a.router-link-active {
  background: var(--yildiztek-orange-soft);
}

dialog {
  position: fixed;
  inset: 0 auto 0 0;
  width: min(365px, 88vw);
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--yildiztek-text);
  background: var(--yildiztek-surface);
}

dialog::backdrop {
  background: rgb(27 24 22 / 46%);
}

:global(html:has(#category-panel[open])) {
  overflow: hidden;
}

.panel-body {
  height: 100%;
  display: flex;
  flex-direction: column;
}

header {
  justify-content: space-between;
  padding: 10px 14px 10px 24px;
  border-bottom: 3px solid var(--yildiztek-orange);
}

.panel-body > header button {
  width: 44px;
  justify-content: center;
}

h2 {
  margin: 0;
  font-size: 20px;
}

.panel-list {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 12px 24px;
}

section + section {
  border-top: 1px solid var(--yildiztek-border);
  margin-top: 10px;
}

h3 {
  margin: 18px 12px 6px;
  font-size: 13px;
  color: #625c56;
}

.category-entry {
  display: flex;
  align-items: center;
  border-radius: 7px;
}

.category-entry a {
  flex: 1;
}

.category-entry.selected {
  background: var(--yildiztek-orange-soft);
}

.detail-toggle {
  width: 44px;
  justify-content: center;
}

@media (min-width: 961px) {
  dialog:has(.panel-detail) {
    width: min(920px, 94vw);
  }

  .panel-body {
    width: 365px;
  }

  .panel-detail {
    position: absolute;
    inset: 0 0 0 365px;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-left: 1px solid var(--yildiztek-border);
  }
}

@media (min-width: 961px) and (hover: hover) {
  .group-toggle i,
  .detail-toggle i {
    opacity: 0;
    transition: opacity 120ms ease;
  }

  .group-toggle:hover i,
  .group-toggle:focus-visible i,
  .category-entry:hover .detail-toggle i,
  .category-entry:focus-within .detail-toggle i {
    opacity: 1;
  }
}


@media (prefers-reduced-motion: no-preference) {
  dialog[open] {
    animation: slide-in 200ms ease-out;
  }

  @keyframes slide-in {
    from { transform: translateX(-100%); }
  }
}

@media (max-width: 960px) {
  .category-content {
    width: calc(100% - 32px);
    gap: 14px;
  }

  .category-links {
    overflow-x: auto;
    gap: 20px;
    scrollbar-width: none;
  }

}

@media (max-width: 520px) {
  .all-categories {
    width: 44px;
    justify-content: center;
    font-size: 18px;
  }

  .all-categories span {
    display: none;
  }
}
</style>
