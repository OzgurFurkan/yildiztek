<script setup lang="ts">
defineProps<{ score: number; count?: number }>()
</script>
<template>
  <div
    class="product-rating"
    role="img"
    :aria-label="
      `Demo puan: 5 üzerinden ${score}` + (count == null ? '' : ', ' + count + ' değerlendirme')
    "
  >
    <i class="pi pi-star-fill" aria-hidden="true" /><strong>{{
      score.toLocaleString('tr-TR')
    }}</strong
    ><span
      >Demo puan<template v-if="count != null"> · {{ count }} değerlendirme</template></span
    >
  </div>
</template>
<style scoped>
i {
  color: #f39b27;
}
strong {
  color: #403b36;
}
span {
  color: #938b83;
}
.compact i {
  font-size: 10px;
}
.compact strong {
  font-weight: 700;
}
</style>
