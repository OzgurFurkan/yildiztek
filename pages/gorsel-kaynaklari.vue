<script setup lang="ts">
import manifest from '~/data/product-images.json'
usePageSeo(
  'Görsel kaynakları',
  'Ürün fotoğraflarının kaynakları, fotoğraf sahipleri ve lisansları.',
)
const credits = manifest.products.filter((product) => product.images.length)
</script>
<template>
  <main>
    <h1>Görsel kaynakları</h1>
    <p>{{ manifest.usage }} <a :href="manifest.policy">iFixit kullanım koşulları</a></p>
    <p>{{ manifest.changes }}</p>
    <section v-for="product in credits" :id="product.id" :key="product.id">
      <h2>
        <NuxtLink :to="'/urun/' + product.id">{{ product.name }}</NuxtLink>
      </h2>
      <ol>
        <li v-for="photo in product.images" :key="photo.src">
          <a v-if="photo.source.startsWith('https://')" :href="photo.source">{{ photo.title }}</a>
          <span v-else>{{ photo.source }}</span> · {{ photo.author }} ·
          <a v-if="photo.licenseUrl" :href="photo.licenseUrl">{{ photo.license }}</a>
          <span v-else>{{ photo.license }}</span>
        </li>
      </ol>
    </section>
  </main>
</template>
<style scoped>
main {
  max-width: 950px;
  padding: 32px 20px;
  margin: auto;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
h2 {
  font-size: 18px;
  margin-bottom: 0;
}
section {
  border-top: 1px solid var(--yildiztek-border);
}
a {
  color: #924000;
  text-underline-offset: 3px;
}
</style>
