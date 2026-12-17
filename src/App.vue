<script setup>
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
</script>

<template>
  <AppHeader />
  <RouterView />
</template>

<style>
body {
  display: block;
}

#app {
  display: block;
  max-width: none;
  margin: 0;
  padding: 0;
}
</style>
