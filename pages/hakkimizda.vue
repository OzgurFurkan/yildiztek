<script setup lang="ts">
const title = 'Hakkımızda'
const intro =
  'Yıldıztek, teknoloji alışverişinin adımlarını deneyebileceğiniz bir eğitim projesidir.'
const sections = [
  {
    heading: 'Katalog nasıl hazırlanıyor?',
    body: 'Telefonlardan kahve makinelerine kadar on kategorideki modelleri aynı yerde karşılaştırabilirsiniz. Fiyat ve puan etiketlerinde demo olarak işaretlenen bilgiler örnektir.',
  },
  {
    heading: 'Bir sipariş verirsem ne olur?',
    body: 'Sipariş akışı stok kontrolü ve durum takibini gösterir. Bu uygulamada ödeme alınmaz ve fiziksel ürün gönderilmez.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
