<script setup lang="ts">
defineProps<{ title: string; links: { to: string; label: string }[]; failed: boolean }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <main class="directory">
    <h1>{{ title }}</h1>
    <div v-if="failed">
      <AtomsErrorMessage>Liste yüklenemedi.</AtomsErrorMessage
      ><AtomsRetryButton @click="$emit('retry')" />
    </div>
    <nav v-else-if="links.length" :aria-label="title">
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to"
        >{{ link.label }} <i class="pi pi-arrow-right" aria-hidden="true"
      /></NuxtLink>
    </nav>
    <AtomsStatusMessage v-else>Henüz listelenecek kayıt yok.</AtomsStatusMessage>
  </main>
</template>
<style scoped>
.directory {
  max-width: 1288px;
  margin: auto;
  padding: 30px 20px 60px;
  min-height: 48vh;
}
nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 16px;
}
a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 24px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 12px;
  color: var(--yildiztek-charcoal);
  text-decoration: none;
  font-weight: 650;
  background: white;
}
a:hover {
  border-color: var(--yildiztek-orange);
}
i {
  color: var(--yildiztek-orange);
}
</style>
