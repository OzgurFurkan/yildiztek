<script setup lang="ts">
const title = 'Kullanım koşulları'
const intro =
  'Bu uygulamayı katalog, sepet ve sipariş akışlarını eğitim amacıyla denemek için kullanabilirsiniz.'
const sections = [
  {
    heading: 'Katalog ve fiyatlar',
    body: 'Modeller karşılaştırma amacıyla listelenir. Demo fiyatları, puanları ve stokları gerçek satış teklifi olarak değerlendirmeyin.',
  },
  {
    heading: 'Hesap kullanımı',
    body: 'Yalnızca kendi hesabınızla işlem yapın. Ortak cihazda işiniz bitince çıkış yapın. Deneme sırasında gerçek ödeme bilgisi girmeyin.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
