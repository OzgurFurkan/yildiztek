<script setup lang="ts">
const title = 'Gizlilik politikası'
const intro = 'Bu sayfa eğitim uygulamasında hangi bilgilerin hangi amaçla kullanıldığını açıklar.'
const sections = [
  {
    heading: 'Hesap ve sipariş bilgileri',
    body: 'Oturum Firebase Authentication ile yönetilir. Profil, adres, hesap sepeti ve sipariş bilgileri Firestore üzerinde saklanır. Yetkili yöneticiler sipariş işlemleri için sipariş ayrıntılarını görebilir.',
  },
  {
    heading: 'Bu cihazdaki veriler',
    body: 'Misafir sepeti için ürün kimlikleri ve adetleri tarayıcıda tutulur. Site verilerini temizlemek cihazdaki kayıtları kaldırabilir. Bu işlem hesabınızdaki siparişleri silmez. Denemelerde örnek adres bilgileri kullanın.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
