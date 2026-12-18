<template>
  <main class="migration-notice">
    <p class="eyebrow">YILDIZTEK · NUxt 3</p>
    <h1>Nuxt altyapısı hazır</h1>
    <p>Bu geçici ana sayfa, Nuxt 3 dosya tabanlı uygulama iskeletini doğrulamak için oluşturuldu.</p>
  </main>
</template>

<style scoped>
.migration-notice {
  display: grid;
  min-height: 100vh;
  align-content: center;
  justify-items: center;
  padding: 32px 20px;
  color: #292725;
  background: linear-gradient(145deg, #fffaf5, #fff 58%, #fff1e5);
  text-align: center;
}

.eyebrow {
  margin: 0 0 12px;
  color: #e9680d;
  font-size: 11px;
  font-weight: 750;
}

h1 {
  margin: 0;
  font-size: clamp(30px, 6vw, 52px);
  font-weight: 750;
}

.migration-notice > p:last-child {
  max-width: 520px;
  margin: 14px 0 0;
  color: #706963;
  font-size: 14px;
  line-height: 1.65;
}
</style>