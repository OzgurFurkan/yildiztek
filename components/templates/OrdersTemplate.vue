<script setup lang="ts">
import { useOrders } from '~/composables/useOrders'
import Button from 'primevue/button'
import OrderProgress from '~/components/molecules/OrderProgress.vue'

const props = defineProps({
  uid: { type: String, required: true },
  orderId: { type: String, required: true },
})
const { orders, pending, error, load } = useOrders(props.uid, props.orderId)
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const date = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/Istanbul',
})
const addresses = { deliveryAddress: 'Teslimat adresi', billingAddress: 'Fatura adresi' }
</script>

<template>
  <main class="orders">
    <NuxtLink v-if="orderId" to="/hesabim/siparislerim">← Siparişlerim</NuxtLink>
    <NuxtLink v-else to="/hesabim">← Hesabım</NuxtLink>
    <h1>{{ orderId ? 'Sipariş detayı' : 'Siparişlerim' }}</h1>
    <Button v-if="!error" label="Yenile" icon="pi pi-refresh" text :disabled="pending" @click="load" />
    <p v-if="pending" role="status">Sipariş bilgileri yükleniyor…</p>
    <section v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <Button label="Tekrar dene" @click="load" />
    </section>
    <section v-else-if="!orders.length">
      <h2>Henüz siparişiniz yok</h2>
      <NuxtLink to="/">Alışverişe başla</NuxtLink>
    </section>
    <article v-for="order in orders" v-else :key="order.orderId">
      <header>
        <div>
          <h2>Sipariş no · {{ order.orderId }}</h2>
          <time :datetime="order.createdAt">{{ date.format(new Date(order.createdAt)) }}</time>
        </div>
        <NuxtLink v-if="!orderId" :to="'/hesabim/siparislerim/' + order.orderId"
          >Sipariş detayı →</NuxtLink
        >
      </header>
      <OrderProgress :status="order.status" :detailed="Boolean(orderId)" />
      <ul>
        <li v-for="item in order.items" :key="item.productId">
          <div>
            {{ item.productName }}<br />
            <small>{{ item.quantity }} adet × {{ money.format(item.unitPriceKurus / 100) }}</small>
          </div>
          <b>{{ money.format((item.quantity * item.unitPriceKurus) / 100) }}</b>
        </li>
      </ul>
      <template v-if="orderId">
        <div class="addresses">
          <section v-for="(label, field) in addresses" :key="field">
            <h3>{{ label }}</h3>
            <template v-if="order[field]">
              <b>{{ order[field].title }} · {{ order[field].fullName }}</b>
              <p>{{ order[field].neighborhood }} {{ order[field].streetAddress }}</p>
              <p>
                {{ order[field].district }} / {{ order[field].city }} {{ order[field].postalCode }}
              </p>
              {{ order[field].phone }}
            </template>
            <p v-else>Bu siparişte adres bilgisi kaydedilmemiş.</p>
          </section>
        </div>
        <h3>Ödeme özeti</h3>
        <p v-if="order.paymentMode === 'simulation'">Simülasyon · Gerçek ödeme alınmadı.</p>
      </template>
      <footer>
        Toplam <strong>{{ money.format(order.totalAmountKurus / 100) }}</strong>
      </footer>
    </article>
  </main>
</template>

<style scoped>
.orders {
  width: min(100% - 32px, 980px);
  margin: 32px auto 64px;
  min-height: 50vh;
  overflow-wrap: anywhere;
}
h1 {
  font-size: 1.65rem;
}
h2,
h3 {
  font-size: 1rem;
}
h2 {
  margin: 0 0 6px;
}
a {
  color: var(--yildiztek-action-text);
  font-weight: 650;
}
article,
main > section {
  background: var(--yildiztek-surface);
  padding: clamp(16px, 3vw, 28px);
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  margin-top: 16px;
}
header,
li,
footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
header {
  margin-bottom: 18px;
}
ul {
  list-style: none;
  padding: 0;
}
li,
footer {
  padding: 16px 0;
  border-top: 1px solid var(--yildiztek-border);
}
time,
small {
  color: #665f59;
}
.addresses {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
}
.addresses section {
  background: #faf9f7;
  padding: 0 16px 16px;
  border-radius: 8px;
}
footer {
  font-size: 1.1rem;
  padding-bottom: 0;
}
</style>
