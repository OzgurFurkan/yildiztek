<script setup lang="ts">
import Button from 'primevue/button'
import AddressForm from '~/components/organisms/AddressForm.vue'
import { useAddresses } from '~/composables/useAddresses'
const props = defineProps({ uid: { type: String, required: true } })
const {
  addresses,
  ready,
  busy,
  error,
  success,
  editing,
  removing,
  reset,
  load,
  edit,
  save,
  remove,
} = useAddresses(props.uid)
</script>
<template>
  <main class="addresses">
    <NuxtLink to="/hesabim">← Hesabım</NuxtLink>
    <header>
      <h1>Adreslerim</h1>
      <Button
        v-if="ready && editing === undefined"
        label="Yeni adres ekle"
        icon="pi pi-plus"
        :disabled="busy"
        @click="edit(null)"
      />
    </header>
    <AtomsStatusMessage v-if="busy">{{ ready ? 'İşleminiz sürüyor…' : 'Adresler yükleniyor…' }}</AtomsStatusMessage>
    <p v-else-if="success" role="status">{{ success }}</p>
    <div v-if="error" role="alert">
      {{ error }} <Button label="Listeyi yenile" severity="secondary" @click="load" />
    </div>
    <AddressForm
      v-if="editing !== undefined"
      :address="editing"
      :busy="busy"
      @save="save"
      @cancel="reset"
    />
    <template v-else-if="ready">
      <section v-if="!addresses.length" class="empty">
        <i class="pi pi-map-marker" aria-hidden="true" />
        <h2>Henüz kayıtlı adresiniz yok</h2>
        <p>Ev veya iş adresinizi ekleyerek başlayabilirsiniz.</p>
      </section>
      <div v-else class="cards">
        <article v-for="row in addresses" :key="row.addressId">
          <h2><i class="pi pi-map-marker" aria-hidden="true" /> {{ row.title }}</h2>
          <strong>{{ row.fullName }}</strong>
          <p>
            {{ row.neighborhood }}<br />{{ row.streetAddress }}<br />{{ row.district }} /
            {{ row.city }} {{ row.postalCode }}
          </p>
          <p>{{ row.phone }}</p>
          <footer v-if="removing === row.addressId">
            <p role="alert">Bu adresi silmek istediğinize emin misiniz?</p>
            <Button label="Evet, sil" severity="danger" :disabled="busy" @click="remove" />
            <Button label="Vazgeç" severity="secondary" :disabled="busy" @click="reset" />
          </footer>
          <footer v-else>
            <Button
              label="Düzenle"
              icon="pi pi-pencil"
              severity="secondary"
              :disabled="busy"
              @click="edit(row)"
            />
            <Button
              label="Sil"
              severity="danger"
              icon="pi pi-trash"
              text
              :disabled="busy"
              @click="removing = row.addressId"
            />
          </footer>
        </article>
      </div>
    </template>
  </main>
</template>
<style scoped>
.addresses {
  max-width: 920px;
  margin: auto;
  padding: 36px 20px 64px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: var(--yildiztek-charcoal);
}
header,
footer {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}
header {
  justify-content: space-between;
  margin: 18px 0 24px;
}
h1,
h2 {
  margin: 0;
  letter-spacing: -0.025em;
}
h2 {
  font-size: 1.25rem;
  margin-bottom: 16px;
}
a,
i {
  color: var(--yildiztek-action-text);
  font-weight: 600;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr));
  gap: 18px;
}
article,
section,
form {
  border: 1px solid var(--yildiztek-border);
  border-radius: 18px;
  padding: clamp(16px, 4vw, 28px);
  background: var(--yildiztek-surface);
  box-shadow: 0 10px 36px #532c0e0c;
}
article {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
article p {
  margin: 8px 0;
  white-space: pre-line;
}
footer {
  margin-top: auto;
  padding-top: 16px;
}
footer p {
  width: 100%;
}
.empty {
  text-align: center;
}
.empty i {
  font-size: 2rem;
  margin-bottom: 12px;
}
[role='status'] {
  padding: 14px;
  background: var(--yildiztek-orange-soft);
  border-radius: 10px;
}
[role='alert'] {
  color: #a22b16;
  margin-bottom: 16px;
}
.addresses :deep(button) {
  padding: 11px 16px;
  border-radius: 10px;
  font-weight: 600;
  gap: 8px;
  cursor: pointer;
}
header button,
.addresses :deep(button[type='submit']) {
  background: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  border: none;
}
@media (max-width: 600px) {
  .addresses {
    padding: 20px 12px;
  }
  h1 {
    font-size: 1.6rem;
  }
}
</style>
