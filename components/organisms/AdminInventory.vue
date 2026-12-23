<script setup lang="ts">
import Button from 'primevue/button'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import { useAdminStock } from '~/composables/useAdminStock'
import { stockLabel } from '~/utils/stockLabel'
import { formatCartPrice } from '~/utils/formatCartPrice'

const props = defineProps({ editable: Boolean })
const {
  categories,
  search,
  category,
  status,
  filtered,
  busy,
  message,
  error,
  editing,
  draft,
  valid,
  edit,
  request,
} = useAdminStock(() => props.editable)
</script>

<template>
  <section class="inventory" :aria-busy="busy">
    <header>
      <h2>{{ editable ? 'Stok' : 'Ürünler' }}</h2>
      <Button label="Yenile" icon="pi pi-refresh" text :disabled="busy" @click="request()" />
    </header>
    <div class="filters">
      <input
        v-model="search"
        type="search"
        placeholder="Ürün, marka veya kod"
        aria-label="Ürün ara"
      />
      <select v-model="category" aria-label="Kategori">
        <option value="">Tüm kategoriler</option>
        <option v-for="name in categories" :key="name">{{ name }}</option>
      </select>
      <select v-model="status" aria-label="Stok durumu">
        <option value="">Tüm stok durumları</option>
        <option>Stokta</option>
        <option>Tükendi</option>
        <option>Tanımsız</option>
      </select>
    </div>
    <AtomsErrorMessage v-if="error">{{ error }}</AtomsErrorMessage>
    <p role="status">{{ busy ? 'İşlem sürüyor…' : message || filtered.length + ' ürün' }}</p>
    <article v-for="p in filtered" :key="p.id">
      <div class="art">
        <AtomsProductThumbnail :key="p.id" :images="p.images">
          <CampaignArtwork variant="category" index="" :icon="p.categoryIcon ?? 'pi-box'" />
        </AtomsProductThumbnail>
      </div>
      <div class="name">
        <NuxtLink :to="'/urun/' + p.id">{{ p.name }}</NuxtLink>
        <small>{{ p.categoryName }} · {{ p.brand }}</small>
        <b>{{ formatCartPrice(p.price) }}</b> <small>{{ p.badge }}</small>
      </div>
      <div class="stock">
        <strong :class="{ empty: !p.quantity }">{{ p.quantity === null ? 'Tanımsız' : stockLabel(p.quantity) }}</strong>
        <span>{{ p.quantity === null ? '—' : p.quantity + ' adet' }}</span>
      </div>
      <template v-if="editable">
        <form v-if="editing === p.id" @submit.prevent="request(p)">
          <input
            v-model="draft"
            :aria-label="p.name + ' stok adedi'"
            inputmode="numeric"
            :disabled="busy"
            required
          />
          <Button type="submit" label="Kaydet" size="small" :disabled="busy || !valid" />
          <Button
            type="button"
            text
            size="small"
            label="Vazgeç"
            :disabled="busy"
            @click="editing = ''"
          />
          <small v-if="!valid">Sıfır veya pozitif tam sayı girin.</small>
        </form>
        <Button v-else label="Düzenle" size="small" outlined :disabled="busy" @click="edit(p)" />
      </template>
    </article>
  </section>
</template>

<style scoped>
.inventory {
  min-width: 0;
  padding: clamp(12px, 2vw, 28px);
  background: white;
  border-radius: 14px;
}
header,
.filters,
article,
form {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
header {
  justify-content: space-between;
}
.filters > * {
  flex: 1 1 155px;
  min-width: 0;
}
input,
select {
  border: 1px solid var(--yildiztek-control-border);
  border-radius: 7px;
  padding: 10px;
  background: white;
  color: inherit;
  font: inherit;
}
article {
  border-top: 1px solid var(--yildiztek-border);
  padding: 16px 0;
}
.art {
  width: 72px;
  height: 72px;
  border-radius: 10px;
  overflow: hidden;
}
.art :deep(.artwork-icon) {
  font-size: 28px;
}
.name {
  flex: 1 1 180px;
  overflow-wrap: anywhere;
}
.name a {
  display: block;
  color: inherit;
  font-weight: 650;
}
.name small:first-of-type {
  display: block;
  margin: 5px 0;
}
.stock {
  display: grid;
  gap: 5px;
  min-width: 90px;
}
.stock strong {
  color: #186442;
}
.stock .empty,
[role='alert'] {
  color: #a62b21;
}
form {
  flex-basis: 100%;
  justify-content: flex-end;
}
form input {
  width: 95px;
}
@media (max-width: 520px) {
  .art {
    width: 52px;
    height: 52px;
  }
  article {
    justify-content: space-between;
  }
  form {
    justify-content: start;
  }
}
</style>
