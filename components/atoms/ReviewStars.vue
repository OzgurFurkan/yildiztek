<script setup lang="ts">
defineProps<{ rating: number }>()
</script>
<template>
  <span class="stars" role="img" :aria-label="`5 üzerinden ${rating} yıldız`">
    <i
      v-for="star in 5"
      :key="star"
      class="pi"
      :class="star <= Math.round(rating) ? 'pi-star-fill' : 'pi-star'"
      aria-hidden="true"
    />
  </span>
</template>
<style scoped>
.stars {
  display: inline-flex;
  gap: 2px;
  color: #f39b27;
}
</style>
