<template>
  <NuxtLink class="brand" to="/" aria-label="Yıldıztek ana sayfa">
    <i class="pi pi-star-fill brand-star" aria-hidden="true"></i>
    <span class="brand-word"
      ><span class="brand-yildiz">yıldız</span><span class="brand-tek">tek</span></span
    >
  </NuxtLink>
</template>
<style scoped>
.brand {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  color: inherit;
  text-decoration: none;
}

.brand-star {
  color: var(--yildiztek-orange);
  font-size: 28px;
  transform: rotate(-9deg);
}

.brand-word {
  font-size: 30px;
  font-weight: 760;
  line-height: 1;
  letter-spacing: 0;
}

.brand-yildiz {
  color: #303030;
}

.brand-tek {
  color: var(--yildiztek-orange);
}

@media (max-width: 760px) {
  .brand-word {
    font-size: 27px;
  }

  .brand-star {
    font-size: 25px;
  }
}
</style>
