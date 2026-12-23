<script setup lang="ts">
defineProps<{ title: string; intro: string; sections: { heading: string; body: string }[] }>()
</script>
<template>
  <main class="info">
    <NuxtLink to="/">Ana sayfa</NuxtLink>
    <h1>{{ title }}</h1>
    <p>{{ intro }}</p>
    <section v-for="section in sections" :key="section.heading">
      <h2>{{ section.heading }}</h2>
      <p>{{ section.body }}</p>
    </section>
    <NuxtLink v-if="$route.path !== '/sss'" to="/sss">Sıkça sorulan sorular</NuxtLink>
    <NuxtLink v-else to="/iletisim">İletişim</NuxtLink>
  </main>
</template>
<style scoped>
.info {
  max-width: 840px;
  margin: auto;
  padding: 40px 20px 64px;
  line-height: 1.65;
  color: var(--yildiztek-charcoal);
}
a {
  color: #984000;
  text-underline-offset: 4px;
}
h1 {
  margin-bottom: 8px;
  font-size: clamp(25px, 4vw, 34px);
}
section {
  margin: 22px 0;
  padding: 20px;
  border: 1px solid var(--yildiztek-border);
  background: white;
  border-radius: 12px;
}
h2 {
  margin: 0;
  font-size: 19px;
}
p {
  margin: 8px 0;
  color: #59534e;
}
</style>
