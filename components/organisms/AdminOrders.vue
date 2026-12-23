<script setup lang="ts">
import Button from 'primevue/button'
import { useAdminOrders } from '~/composables/useAdminOrders'
import { orderLabels } from '~/types/order'
import OrderProgress from '~/components/molecules/OrderProgress.vue'

const { filtered, detail, search, status, actions, busy, error, load } = useAdminOrders()
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const date = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'medium',
  timeStyle: 'medium',
  timeZone: 'Europe/Istanbul',
})
const addresses = { deliveryAddress: 'Teslimat adresi', billingAddress: 'Fatura adresi' }
function confirmCancel() {
  return window.confirm('Sipariş iptal edilsin mi? Bu işlem geri alınamaz.')
}
</script>

<template>
  <section class="management" :aria-busy="busy">
    <header>
      <h2>{{ detail ? 'Sipariş detayı' : 'Siparişler' }}</h2>
      <Button
        v-if="detail"
        label="Listeye dön"
        icon="pi pi-arrow-left"
        text
        :disabled="busy"
        @click="load()"
      />
      <Button
        label="Yenile"
        icon="pi pi-refresh"
        text
        :disabled="busy"
        @click="load(detail ?? undefined)"
      />
    </header>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="busy" role="status">Sipariş bilgileri güncelleniyor…</p>
    <template v-if="!detail">
      <div class="filters">
        <input
          v-model="search"
          type="search"
          aria-label="Sipariş ara"
          placeholder="Sipariş no, müşteri veya ürün"
        />
        <select v-model="status" aria-label="Sipariş durumu">
          <option value="">Tüm durumlar</option>
          <option v-for="(label, key) in orderLabels" :key="key" :value="key">{{ label }}</option>
        </select>
      </div>
      <p v-if="!busy && !error" role="status">
        {{ filtered.length ? filtered.length + ' sipariş' : 'Sipariş bulunamadı.' }}
      </p>
    </template>
    <article
      v-for="order in detail ? [detail] : filtered"
      :key="order.customerUid + '/' + order.orderId"
    >
      <header>
        <time :datetime="order.createdAt">{{ date.format(new Date(order.createdAt)) }}</time>
        <strong>{{ money.format(order.totalAmountKurus / 100) }}</strong>
      </header>
      <h3>Sipariş no · {{ order.orderId }}</h3>
      <p>Müşteri · {{ order.customerName || order.customerUid }}</p>
      <small v-if="detail && order.customerName">UID · {{ order.customerUid }}</small>
      <OrderProgress :status="order.status" :detailed="!!detail" />
      <ul>
        <li v-for="item in order.items" :key="item.productId">
          {{ item.productName }} · {{ item.quantity }} adet ×
          {{ money.format(item.unitPriceKurus / 100) }}
        </li>
      </ul>
      <Button
        v-if="!detail"
        label="Detay"
        outlined
        size="small"
        :disabled="busy"
        @click="load(order)"
      />
      <template v-else>
        <p v-if="order.paymentMode === 'simulation'">Simülasyon · Gerçek ödeme alınmadı.</p>
        <div class="addresses">
          <div v-for="(label, key) in addresses" :key="key">
            <strong>{{ label }}</strong>
            <template v-if="order[key]">
              <p>{{ order[key].fullName }} · {{ order[key].phone }}</p>
              {{ order[key].neighborhood }} {{ order[key].streetAddress }}
              {{ order[key].district }} / {{ order[key].city }} {{ order[key].postalCode }}
            </template>
            <p v-else>Adres kaydedilmemiş.</p>
          </div>
        </div>
        <p v-if="order.stockReturned">Stok iade edildi.</p>
        <div class="actions">
          <Button
            v-for="target in actions"
            :key="target"
            :disabled="busy || !!error"
            :severity="target === 'cancelled' ? 'danger' : 'primary'"
            :label="
              target === 'cancelled'
                ? 'Siparişi iptal et'
                : orderLabels[target] + ' olarak işaretle'
            "
            @click="target !== 'cancelled' || confirmCancel() ? load(order, target) : undefined"
          />
        </div>
        <h3>Durum geçmişi</h3>
        <p v-if="!order.history?.length">Henüz durum değişikliği yok.</p>
        <p v-for="event in order.history" :key="event.to">
          {{ date.format(new Date(event.at)) }} · {{ orderLabels[event.from] }} →
          {{ orderLabels[event.to] }}
          <small>Yönetici · {{ event.adminUid }}</small>
        </p>
      </template>
    </article>
  </section>
</template>

<style scoped>
.management {
  min-width: 0;
  padding: clamp(14px, 2vw, 28px);
  border-radius: 14px;
  background: white;
  overflow-wrap: anywhere;
}
header,
.filters,
.actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
h2,
time {
  margin-right: auto;
}
input,
select {
  padding: 12px;
  border: 1px solid var(--yildiztek-control-border);
  border-radius: 8px;
  font: inherit;
  color: inherit;
  min-width: 0;
  background: white;
  flex: 1 1 200px;
}
article {
  border: 1px solid var(--yildiztek-border);
  padding: 16px;
  border-radius: 12px;
  margin-top: 14px;
}
h3 {
  font-size: 1rem;
}
small {
  display: block;
  color: #655d56;
  margin: 6px 0;
}
li {
  margin: 8px 0;
}
ul {
  padding-left: 18px;
}
.addresses {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: 12px;
}
.addresses div {
  background: var(--yildiztek-orange-soft);
  border-radius: 9px;
  padding: 14px;
}
.actions {
  margin-top: 20px;
}
[role='alert'] {
  color: #a52b22;
}
</style>
