<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  layout: false,
})

const name = ref('')
const greeting = ref('')

function greet(): void {
  const trimmedName = name.value.trim()

  greeting.value = trimmedName
    ? `Merhaba, ${trimmedName}! Yıldıztek'e hoş geldin.`
    : 'Lütfen selam vermeden önce adınızı girin.'
}

function clearGreeting(): void {
  name.value = ''
  greeting.value = ''
}
useSeoMeta({ title: 'Bileşen testi | Yıldıztek', robots: 'noindex' })
</script>

<template>
  <main class="greeting-page">
    <section class="greeting-panel" aria-labelledby="page-title">
      <div class="brand-mark" aria-hidden="true">
        <i class="pi pi-star-fill"></i>
      </div>

      <p class="eyebrow">YILDIZTEK · İLETİŞİM TESTİ</p>
      <h1 id="page-title">Günün güzel geçsin.</h1>
      <p class="intro">Adını yaz, sana küçük bir selam gönderelim.</p>

      <form class="greeting-form" @submit.prevent="greet">
        <label for="visitor-name">Adın</label>
        <InputText
          id="visitor-name"
          v-model="name"
          class="name-input"
          type="text"
          autocomplete="given-name"
          placeholder="Adını buraya yaz"
        />

        <div class="form-actions">
          <Button type="submit" label="Selam ver" icon="pi pi-send" />
          <Button
            type="button"
            label="Temizle"
            icon="pi pi-refresh"
            severity="secondary"
            outlined
            @click="clearGreeting"
          />
        </div>
      </form>

      <p
        v-if="greeting"
        class="greeting-message"
        :class="{ 'is-warning': !name.trim() }"
        :role="name.trim() ? 'status' : 'alert'"
      >
        <i :class="name.trim() ? 'pi pi-sparkles' : 'pi pi-info-circle'" aria-hidden="true"></i>
        {{ greeting }}
      </p>

      <div class="panel-footer">
        <span class="footer-dot"></span>
        Teknoloji, sana iyi gelsin.
      </div>
    </section>
  </main>
</template>

<style scoped>
.greeting-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 48px 24px;
  color: #282724;
  background:
    linear-gradient(135deg, rgb(255 255 255 / 78%), rgb(255 247 239 / 90%)),
    repeating-linear-gradient(135deg, #f8f6f2 0 1px, #fbfaf8 1px 12px);
}

.greeting-panel {
  width: min(100%, 520px);
  padding: 42px;
  border: 1px solid #e8e2da;
  border-radius: 12px;
  background: rgb(255 255 255 / 94%);
  box-shadow: 0 20px 60px rgb(52 43 34 / 9%);
}

.brand-mark {
  display: grid;
  width: 46px;
  height: 46px;
  margin-bottom: 26px;
  place-items: center;
  border-radius: 12px;
  color: #fff;
  background: #f97316;
  box-shadow: 0 7px 16px rgb(249 115 22 / 24%);
  font-size: 19px;
}

.eyebrow {
  margin: 0 0 10px;
  color: #d65b0c;
  font-size: 11px;
  font-weight: 750;
}

h1 {
  margin: 0;
  font-size: 34px;
  font-weight: 750;
  line-height: 1.15;
}

.intro {
  margin: 12px 0 30px;
  color: #716b65;
  font-size: 15px;
  line-height: 1.6;
}

.greeting-form {
  display: grid;
  gap: 10px;
}

.greeting-form label {
  color: #383531;
  font-size: 13px;
  font-weight: 700;
}

.name-input {
  width: 100%;
  min-height: 48px;
  border-color: #d9d3cc;
  border-radius: 6px;
  font-size: 15px;
}

.name-input:focus {
  border-color: #f97316;
  box-shadow: 0 0 0 3px rgb(249 115 22 / 14%);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.form-actions :deep(.p-button) {
  min-height: 44px;
  border-radius: 6px;
}

.form-actions :deep(.p-button:not(.p-button-outlined)) {
  border-color: #f97316;
  background: #f97316;
}

.form-actions :deep(.p-button:not(.p-button-outlined):hover) {
  border-color: #dc610e;
  background: #dc610e;
}

.greeting-message {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 22px 0 0;
  padding: 14px 15px;
  border: 1px solid #cce8d7;
  border-radius: 6px;
  color: #245c3e;
  background: #f0faf3;
  font-size: 14px;
  line-height: 1.5;
}

.greeting-message > i {
  flex: 0 0 auto;
  margin-top: 2px;
}

.greeting-message.is-warning {
  border-color: #f2d6a5;
  color: #80530d;
  background: #fff9eb;
}

.panel-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid #eee9e3;
  color: #847d76;
  font-size: 12px;
}

.footer-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #f97316;
}

@media (max-width: 520px) {
  .greeting-page {
    min-height: 100svh;
    padding: 24px 16px;
  }

  .greeting-panel {
    padding: 30px 22px;
  }

  h1 {
    font-size: 29px;
  }

  .form-actions {
    display: grid;
    grid-template-columns: 1fr;
  }
}
</style>