<script setup>
import phoneImage from '../assets/hero/phone.png'
import laptopImage from '../assets/hero/laptop.png'

const banners = [
  {
    id: 'renewed-phones',
    eyebrow: 'AKILLI SEÇİM',
    title: 'Yenilenmiş telefonlar',
    description: 'Kontrol edilmiş cihazlar, daha avantajlı bir başlangıç.',
    action: 'Yenilenmişleri incele',
    image: phoneImage,
    imageAlt: 'Yenilenmiş telefon kampanyası',
    theme: 'banner-renewed',
  },
  {
    id: 'laptop-deals',
    eyebrow: 'GÜCÜNÜ YÜKSELT',
    title: 'Bilgisayar fırsatları',
    description: 'Üretmek, çalışmak ve oynamak için doğru bilgisayarı bul.',
    action: 'Bilgisayar fırsatlarını gör',
    image: laptopImage,
    imageAlt: 'Dizüstü bilgisayar kampanyası',
    theme: 'banner-computers',
  },
]
</script>

<template>
  <section class="campaign-banners" aria-labelledby="campaign-banners-heading">
    <div class="section-heading">
      <div>
        <p class="section-kicker"><span></span> YILDIZTEK FIRSATLARI</p>
        <h2 id="campaign-banners-heading">İyi teknoloji, iyi fırsatlarla.</h2>
      </div>
    </div>

    <div class="banner-grid">
      <article v-for="banner in banners" :key="banner.id" class="banner-card" :class="banner.theme">
        <div class="banner-copy">
          <p class="banner-eyebrow"><span></span>{{ banner.eyebrow }}</p>
          <h3>{{ banner.title }}</h3>
          <p class="banner-description">{{ banner.description }}</p>
          <div class="banner-action" aria-hidden="true">
            <span>{{ banner.action }}</span>
            <i class="pi pi-arrow-right"></i>
          </div>
        </div>
        <div class="banner-art">
          <span class="banner-orbit orbit-outer"></span>
          <span class="banner-orbit orbit-inner"></span>
          <img :src="banner.image" :alt="banner.imageAlt" />
        </div>
        <span class="banner-number" aria-hidden="true">0{{ banners.indexOf(banner) + 1 }}</span>
      </article>
    </div>
  </section>
</template>

<style scoped>
.campaign-banners {
  width: min(100%, 1240px);
  margin: 52px auto 0;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 18px;
}

.section-kicker,
.banner-eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  color: #77716c;
  font-size: 11px;
  font-weight: 750;
}

.section-kicker span,
.banner-eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f97316;
}

.section-heading h2 {
  margin: 7px 0 0;
  color: #272625;
  font-size: 26px;
  font-weight: 720;
  line-height: 1.2;
}

.banner-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.banner-card {
  position: relative;
  display: grid;
  min-height: 260px;
  grid-template-columns: 1.05fr 0.95fr;
  overflow: hidden;
  border: 1px solid rgb(54 47 40 / 8%);
  border-radius: 9px;
  isolation: isolate;
}

.banner-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 28px 0 28px 30px;
}

.banner-eyebrow {
  color: #83624e;
  font-size: 10px;
}

.banner-card h3 {
  max-width: 250px;
  margin: 14px 0 8px;
  color: #2b2927;
  font-size: clamp(22px, 2.2vw, 29px);
  font-weight: 730;
  line-height: 1.12;
}

.banner-description {
  max-width: 265px;
  margin: 0;
  color: #625c56;
  font-size: 12px;
  line-height: 1.6;
}

.banner-action {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  color: #d95f0b;
  font-size: 11px;
  font-weight: 750;
}

.banner-action i {
  font-size: 11px;
  transition: transform 160ms ease;
}

.banner-card:hover .banner-action i {
  transform: translateX(4px);
}

.banner-art {
  position: relative;
  display: grid;
  min-width: 0;
  place-items: center;
  overflow: hidden;
}

.banner-art img {
  position: relative;
  z-index: 1;
  width: min(96%, 245px);
  aspect-ratio: 1;
  object-fit: contain;
  filter: drop-shadow(0 14px 16px rgb(34 31 28 / 16%));
  transition: transform 220ms ease;
}

.banner-card:hover .banner-art img {
  transform: scale(1.04);
}

.banner-orbit {
  position: absolute;
  width: 220px;
  aspect-ratio: 1;
  border: 1px solid rgb(249 115 22 / 22%);
  border-radius: 50%;
}

.orbit-outer {
  transform: scaleX(1.3) rotate(-23deg);
}

.orbit-inner {
  width: 180px;
  transform: scaleX(1.2) rotate(28deg);
}

.banner-number {
  position: absolute;
  z-index: 2;
  right: 16px;
  bottom: 12px;
  color: rgb(63 53 43 / 45%);
  font-size: 10px;
  font-weight: 750;
}

.banner-renewed {
  background: linear-gradient(112deg, #fff8f1, #fff0e4 58%, #f5d8c3);
}

.banner-renewed .banner-art {
  background: radial-gradient(ellipse at 48% 50%, #fff 0%, #f7e3d5 66%, #f0d2bd 100%);
}

.banner-computers {
  background: linear-gradient(112deg, #f8f8f6, #f0f0ec 58%, #dcdfdb);
}

.banner-computers .banner-art {
  background: radial-gradient(ellipse at 48% 50%, #fff 0%, #e8e9e5 66%, #d2d5d1 100%);
}

@media (max-width: 760px) {
  .campaign-banners {
    margin-top: 38px;
  }

  .section-heading h2 {
    font-size: 23px;
  }

  .banner-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .banner-card {
    min-height: 230px;
  }
}

@media (max-width: 460px) {
  .banner-card {
    min-height: 210px;
    grid-template-columns: 1.1fr 0.9fr;
  }

  .banner-copy {
    padding: 22px 0 22px 18px;
  }

  .banner-card h3 {
    margin-top: 11px;
    font-size: 21px;
  }

  .banner-description {
    font-size: 11px;
  }

  .banner-action {
    gap: 7px;
    margin-top: 14px;
    font-size: 10px;
  }

  .banner-art img {
    width: min(112%, 190px);
  }

  .banner-orbit {
    width: 170px;
  }

  .orbit-inner {
    width: 140px;
  }
}
</style>