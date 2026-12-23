<script setup lang="ts">
const title = 'Sıkça sorulan sorular'
const intro = 'Arama, sepet ve sipariş takibi hakkında kısa yanıtlar.'
const sections = [
  {
    heading: 'Bir markanın yalnızca telefonlarını nasıl bulurum?',
    body: 'Kategorilerden Telefon bölümünü açın ve marka filtresini seçin. Üstteki genel arama aynı markanın diğer kategorilerini de gösterebilir.',
  },
  {
    heading: 'Giriş yapmadan sepete ürün ekleyebilir miyim?',
    body: 'Evet. Misafir sepeti bu tarayıcıda saklanır. Tarayıcı verilerini temizlediğinizde yerel sepet silinebilir.',
  },
  {
    heading: 'Siparişimi nerede görürüm?',
    body: 'Siparişi verdiğiniz hesapla giriş yapın. Kullanıcı menüsünden Siparişlerim bölümünü açıp sipariş numarasını seçin.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
