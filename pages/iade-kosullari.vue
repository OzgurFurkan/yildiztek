<script setup lang="ts">
const title = 'İade koşulları'
const intro =
  'Yıldıztek üzerinden verilen siparişler eğitim amaçlıdır. Gerçek tahsilat, teslimat veya para iadesi yapılmaz.'
const sections = [
  {
    heading: 'İptal hangi aşamalarda mümkün?',
    body: 'Yönetici, sipariş alındığında veya hazırlanırken iptal işlemi yapabilir. Kargoya verildi ya da teslim edildi olarak işaretlenen örnek siparişlerde bu işlem sunulmaz.',
  },
  {
    heading: 'İptali nasıl kontrol ederim?',
    body: 'Siparişlerim ekranında ilgili kaydın durumuna bakın. İptal edilen kayıtta kırmızı iptal işareti görünür. Fiziksel bir ürünü herhangi bir adrese göndermeyin.',
  },
]
usePageSeo(title, intro)
</script>
<template><TemplatesInfoTemplate :title="title" :intro="intro" :sections="sections" /></template>
