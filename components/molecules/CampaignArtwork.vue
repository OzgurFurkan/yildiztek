<script setup lang="ts">
import type { ProductImage } from '~/types/catalog'

type ArtworkVariant = 'hero-phone' | 'hero-laptop' | 'hero-audio' | 'banner-phone' | 'banner-laptop' | 'category'

defineProps<{
  photo?: ProductImage
  eager?: boolean
  icon: string
  index: string
  variant: ArtworkVariant
}>()
</script>

<template>
  <div class="campaign-artwork" :class="`artwork-${variant}`" aria-hidden="true">
    <span class="artwork-stripe"></span>
    <img
      v-if="photo"
      class="artwork-product"
      :src="photo.src"
      :srcset="photo.thumbnail + ' 360w, ' + photo.src + ' 960w'"
      sizes="(max-width: 520px) 280px, 420px"
      :width="photo.width"
      :height="photo.height"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      alt=""
    />
    <span v-else class="artwork-icon"><i class="pi" :class="icon"></i></span>
    <span class="artwork-index">{{ index }}</span>
    <span class="artwork-signature"><i class="pi pi-star-fill"></i> YILDIZTEK</span>
  </div>
</template>

<style scoped>
.campaign-artwork {
  position: relative;
  display: grid;
  width: 100%;
  height: 100%;
  overflow: hidden;
  place-items: center;
  isolation: isolate;
  background-color: #fff3e9;
  background-image: repeating-linear-gradient(135deg, rgb(255 255 255 / 28%) 0 1px, transparent 1px 15px);
}

.campaign-artwork::before {
  position: absolute;
  z-index: -1;
  top: 0;
  right: 12%;
  width: 1px;
  height: 100%;
  background: rgb(113 79 54 / 10%);
  content: '';
  transform: rotate(24deg) scaleY(1.5);
}

.artwork-stripe {
  position: absolute;
  top: 0;
  right: 25%;
  width: 1px;
  height: 100%;
  background: rgb(113 79 54 / 8%);
  transform: rotate(24deg) scaleY(1.5);
}

.artwork-product {
  position: absolute;
  width: min(84%, 460px);
  height: 90%;
  object-fit: contain;
  mix-blend-mode: multiply;
}

.artwork-icon {
  display: grid;
  width: 150px;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid rgb(81 61 46 / 12%);
  border-radius: 34px;
  color: #d65b0c;
  background: rgb(255 255 255 / 76%);
  box-shadow: 0 24px 44px rgb(52 43 34 / 15%);
  font-size: 64px;
  transform: rotate(-7deg);
  transition: transform 220ms ease;
}

.campaign-artwork:hover .artwork-icon {
  transform: rotate(0) translateY(-3px);
}

.artwork-index {
  position: absolute;
  right: 11%;
  bottom: 10%;
  color: #51463e;
  font-size: 12px;
  font-weight: 750;
}

.artwork-signature {
  position: absolute;
  top: 10%;
  left: 9%;
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgb(63 53 43 / 65%);
  font-size: 9px;
  font-weight: 750;
}

.artwork-signature i {
  color: #f97316;
  font-size: 10px;
}

.artwork-hero-phone {
  background-color: #f7ddcb;
}

.artwork-hero-laptop,
.artwork-banner-laptop {
  background-color: #e4e6e1;
}

.artwork-hero-audio {
  background-color: #eadcc9;
}

.artwork-banner-phone {
  background-color: #f5dfcf;
}

.artwork-category {
  background-color: #fff3e9;
}

.artwork-category .artwork-icon {
  width: 104px;
  border-radius: 25px;
  font-size: 43px;
}

@media (max-width: 760px) {
  .artwork-icon {
    width: 126px;
    border-radius: 29px;
    font-size: 55px;
  }
}

@media (max-width: 460px) {
  .artwork-icon {
    width: 98px;
    border-radius: 23px;
    font-size: 43px;
  }

  .artwork-category .artwork-icon {
    width: 84px;
    font-size: 36px;
  }
}
</style>