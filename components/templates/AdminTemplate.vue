<script setup lang="ts">
import { ref } from 'vue'
import AdminOrders from '~/components/organisms/AdminOrders.vue'
import AdminInventory from '~/components/organisms/AdminInventory.vue'

const active = ref('Genel bakış')
defineProps({ account: { type: String, required: true } })
const sections = [
  { title: 'Ürünler', icon: 'pi-box' },
  { title: 'Stok', icon: 'pi-warehouse' },
  { title: 'Siparişler', icon: 'pi-shopping-bag' },
]
</script>

<template>
  <main class="dashboard">
    <nav aria-label="Yönetim menüsü">
      <h1>Yönetim Paneli</h1>
      <button type="button" :aria-pressed="active === 'Genel bakış'" @click="active = 'Genel bakış'">
        <i class="pi pi-home" aria-hidden="true" /> Genel bakış
      </button>
      <button v-for="section in sections" :key="section.title" type="button"
        :aria-pressed="active === section.title" @click="active = section.title">
        <i class="pi" :class="section.icon" aria-hidden="true" />{{ section.title }}
      </button>
    </nav>
    <AdminOrders v-if="active === 'Siparişler'" />
    <AdminInventory v-else-if="active !== 'Genel bakış'" :editable="active === 'Stok'" />
    <section v-else id="overview">
      <p class="eyebrow">YILDIZTEK</p>
      <h2>Genel bakış</h2>
      <div class="identity">
        <i class="pi pi-shield" aria-hidden="true" />
        <div>
          <strong>Yönetici</strong><bdi>{{ account }}</bdi>
        </div>
      </div>
      <p>
        Yönetici erişiminiz doğrulandı. Ürünleri, stokları veya siparişleri incelemek için menüden bir bölüm seçin.
      </p>
      <NuxtLink to="/">Mağazaya dön <i class="pi pi-arrow-right" aria-hidden="true" /></NuxtLink>
    </section>
  </main>
</template>

<style scoped>
.dashboard {
  display: grid;
  grid-template-columns: 265px minmax(0, 1fr);
  gap: 24px;
  width: min(100% - 32px, 1240px);
  margin: 32px auto 64px;
}
nav,
section {
  border-radius: 14px;
}
nav {
  padding: 22px 16px;
  color: white;
  background: var(--yildiztek-charcoal);
}
h1 {
  margin: 6px 10px 24px;
  font-size: 21px;
}
nav button,
nav span,
.identity {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 14px;
  border-radius: 8px;
}
nav button {
  width: 100%;
  background: transparent;
  color: inherit;
  border: 0;
  cursor: pointer;
  font: inherit;
}
nav button:hover { background: #444; }
nav button[aria-pressed="true"] {
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
  font-weight: 700;
  text-decoration: none;
}
nav span {
  color: var(--yildiztek-text-subtle-on-dark);
}
small {
  margin-left: auto;
  font-size: 12px;
}
section {
  border: 1px solid var(--yildiztek-border);
  background: white;
  padding: clamp(20px, 4vw, 42px);
}
.eyebrow {
  margin: 0;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
}
h2 {
  font-size: 28px;
  margin: 6px 0 22px;
}
.identity {
  background: var(--yildiztek-orange-soft);
  overflow-wrap: anywhere;
}
.identity i {
  font-size: 24px;
  color: var(--yildiztek-orange-deep);
}
bdi {
  display: block;
  margin-top: 4px;
}
section p {
  line-height: 1.6;
}
section a {
  color: inherit;
  font-weight: 650;
  text-decoration-color: var(--yildiztek-orange);
}
@media (max-width: 740px) {
  .dashboard {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 16px;
    gap: 12px;
  }
  nav span {
    padding-block: 9px;
  }
}
</style>
