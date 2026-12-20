<script setup lang="ts">
import { computed } from 'vue'
import CategoryTemplate from '~/components/templates/CategoryTemplate.vue'

const route = useRoute()

const slug = computed(() => {
  const routeSlug = route.params.slug
  return Array.isArray(routeSlug) ? routeSlug[0] ?? '' : routeSlug
})
</script>

<template>
  <CategoryTemplate :slug="slug" />
</template>