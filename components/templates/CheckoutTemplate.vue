<script setup lang="ts">
import Button from 'primevue/button'
import { useState } from '#imports'
import { computed, onBeforeUnmount, useTemplateRef, watch, watchEffect } from 'vue'
import CartSyncStatus from '~/components/organisms/CartSyncStatus.vue'
import ShippingOptions from '~/components/molecules/ShippingOptions.vue'
import CheckoutAddresses from '~/components/organisms/CheckoutAddresses.vue'
import PaymentCardForm from '~/components/organisms/PaymentCardForm.vue'
import { useCheckout } from '~/composables/useCheckout'
import { useCartStore } from '~/stores/cart'
import { shippingMethods } from '~/types/order'

const props = defineProps({ uid: { type: String, required: true } })
const cart = useCartStore()
const {
  busy,
  receipt,
  pending,
  error,
  rows,
  total,
  unavailable,
  changed,
  refresh,
  submit,
  selection,
  payment,
  proceed,
  shippingChoice,
  shipping,
  confirmShipping,
} = useCheckout(props.uid)
// A pending request keeps the option it was first sent with.
const shippingSummary = computed(() => {
  const method = pending.value?.shippingMethod ?? shipping.value
  return method ? shippingMethods[method] : null
})
// The checkout layout renders the step indicator.
const step = useState('checkout-step', () => 0)
watchEffect(() => {
  step.value = receipt.value ? 0 : payment.value ? 4 : selection.value ? 3 : 2
})
onBeforeUnmount(() => {
  step.value = 0
})
const heading = useTemplateRef('heading')
watch([selection, payment, receipt], () => heading.value?.focus(), { flush: 'post' })
// A retry of a pending request was already checked, so it does not ask for the card again.
const cardForm = useTemplateRef<InstanceType<typeof PaymentCardForm>>('cardForm')
function confirmOrder() {
  if (!pending.value && !cardForm.value?.validate()) return
  submit()
}
const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
</script>

<template>
  <main class="checkout" :class="{ stepped: !receipt }">
    <section v-if="receipt" class="receipt" role="status">
      <i class="pi pi-check-circle" aria-hidden="true" />
      <h1 ref="heading" tabindex="-1">{{ receipt.title }}</h1>
      <p>
        Sipariş numarası <strong>{{ receipt.orderId }}</strong>
      </p>
      <p>
        Onaylanan toplam <strong>{{ currency.format(receipt.totalAmountKurus / 100) }}</strong>
      </p>
      <p>Bu işlem eğitim amaçlı bir simülasyondur. Ödeme alınmadı.</p>
      <NuxtLink to="/">Alışverişe devam et</NuxtLink>
    </section>
    <template v-else>
      <NuxtLink v-if="!busy" to="/sepet">← Sepetime dön</NuxtLink>
      <h1 ref="heading" tabindex="-1">{{ payment ? 'Ödeme' : selection ? 'Kargo seçimi' : 'Adres seçimi' }}</h1>
      <CartSyncStatus />
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="rows.length" class="review">
        <CheckoutAddresses
          v-if="!pending"
          v-show="!selection"
          :uid="uid"
          :disabled="cart.disabled || changed || unavailable"
          @proceed="proceed"
        />
        <section v-if="selection && !payment">
          <ShippingOptions v-model="shippingChoice" />
          <button type="button" class="back" @click="selection = null">Adres seçimine dön</button>
          <button type="button" :disabled="cart.disabled || changed || unavailable" @click="confirmShipping">
            Ödemeye geç
          </button>
        </section>
        <section v-if="payment">
          <template v-if="selection">
            <h2>Adresler</h2>
            <p v-for="(address, kind) in selection" :key="kind">
              <strong
                >{{ kind === 'delivery' ? 'Teslimat' : 'Fatura' }} · {{ address.title }}</strong
              ><br />
              {{ address.fullName }} · {{ address.neighborhood }}, {{ address.streetAddress }},
              {{ address.district }} / {{ address.city }}
            </p>
            <Button
              v-if="!pending && !busy"
              class="back"
              label="Adres seçimini değiştir"
              @click="selection = null"
            />
          </template>
          <template v-if="shippingSummary">
            <h2>Kargo</h2>
            <p>{{ shippingSummary.label }} · Ücretsiz</p>
            <Button
              v-if="!pending && !busy"
              class="back"
              label="Kargo seçimini değiştir"
              @click="shipping = null"
            />
          </template>
          <h2>Ürünler</h2>
          <ul>
            <li v-for="row in rows" :key="row.productId">
              <div>
                <strong>{{ row.name }}</strong>
                <p>
                  {{ row.quantity }} adet ×
                  {{ row.unit ? currency.format(row.unit / 100) : 'Fiyat bulunamadı' }}
                </p>
              </div>
              <strong v-if="row.unit">{{
                currency.format((row.quantity * row.unit) / 100)
              }}</strong>
            </li>
          </ul>
          <PaymentCardForm v-if="!pending" ref="cardForm" :disabled="busy" />
        </section>
        <aside>
          <h2>Sipariş özeti</h2>
          <div class="total">
            Toplam <strong>{{ unavailable ? '—' : currency.format(total / 100) }}</strong>
          </div>
          <p class="notice">
            Ödeme eğitim amaçlı bir simülasyondur. Kart bilgisi gönderilmez ve ücret alınmaz.
          </p>
          <p v-if="busy" role="status">Siparişiniz doğrulanıyor…</p>
          <template v-else-if="pending">
            <p role="status">
              Önceki isteğin sonucu bekleniyor. Tekrar denediğinizde yalnızca burada gösterilen
              ürünler için aynı istek gönderilir.
            </p>
            <p v-if="changed && !cart.disabled">Güncel sepetiniz bu istekten farklı.</p>
          </template>
          <template v-else-if="changed && !cart.disabled">
            <p role="alert">Sepetiniz değişti. Onaylamadan önce güncel ürünleri kontrol edin.</p>
            <Button label="Sepeti güncelle" @click="refresh" />
          </template>
          <p v-else-if="unavailable" role="alert">Sepetteki bazı ürünler artık mevcut değil.</p>
          <Button
            v-if="payment && (pending || !changed)"
            :disabled="busy || (!pending && (cart.disabled || unavailable))"
            :loading="busy"
            :label="pending && !busy ? 'Aynı isteği tekrar dene' : 'Siparişi onayla'"
            @click="confirmOrder"
          />
        </aside>
      </div>
      <section v-else-if="!cart.disabled" role="status">
        <h2>Sepetiniz boş</h2>
        <NuxtLink to="/">Ürünleri keşfet</NuxtLink>
      </section>
    </template>
  </main>
</template>

<style scoped>
.checkout {
  max-width: 1060px;
  margin: auto;
  padding: 36px 20px 64px;
  color: var(--yildiztek-charcoal);
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.checkout.stepped {
  padding-top: 0;
}
a {
  color: var(--yildiztek-action-text);
  font-weight: 600;
}
h1 {
  font-size: 1.75rem;
}
h2 {
  margin: 0 0 16px;
  font-size: 1.2rem;
}
.review {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  align-items: start;
  gap: 20px;
}
section,
aside {
  padding: 24px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 16px;
  background: var(--yildiztek-surface);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li,
.total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  border-top: 1px solid var(--yildiztek-border);
  padding-top: 16px;
  flex-wrap: wrap;
}
li div {
  flex: 1 1 190px;
}
li p {
  margin: 4px 0 0;
}
li + li {
  margin-top: 16px;
}
.total strong {
  font-size: 1.35rem;
}
.notice {
  padding: 14px;
  background: var(--yildiztek-orange-soft);
  border-radius: 10px;
  font-size: 0.925rem;
}
button {
  width: 100%;
  padding: 13px;
  background: var(--yildiztek-orange);
  color: var(--yildiztek-charcoal);
  border: none;
  font-weight: 700;
  border-radius: 8px;
}
button:enabled:hover {
  background: var(--yildiztek-orange-light);
}
.back {
  background: var(--yildiztek-orange-soft);
  margin-bottom: 24px;
}

section .back:first-of-type {
  margin-top: 18px;
  margin-bottom: 12px;
}
[role='alert'] {
  color: #a22b16;
}
.receipt {
  max-width: 600px;
  margin: auto;
  text-align: center;
}
.receipt i {
  font-size: 3rem;
  color: var(--yildiztek-action-text);
}
.receipt strong {
  display: block;
}
@media (max-width: 760px) {
  .checkout {
    padding: 20px 12px;
  }
  .review {
    grid-template-columns: minmax(0, 1fr);
  }
  section,
  aside {
    padding: 16px;
  }
}
</style>
