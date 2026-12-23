<script setup lang="ts">
const title = 'İletişim'
const intro =
  'Yıldıztek bir ders projesidir. Bu sitede canlı müşteri hizmeti veya mesaj gönderme kanalı bulunmuyor.'
const sections = [
  {
    heading: 'Proje hakkında geri bildirim',
    body: 'Ders kapsamında size iletilen proje iletişim kanalını kullanabilirsiniz. Bildirimde sayfanın yolunu, tarayıcınızı ve sorunun hangi adımda oluştuğunu belirtin.',
  },
  {
    heading: 'Kişisel bilgilerinizi koruyun',
    body: 'Ekran görüntülerinden adınızı, adresinizi ve sipariş numaranızı kaldırın. Parola, oturum bilgisi veya ödeme bilgisi paylaşmayın.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
