<script setup>
import { ref } from 'vue'
import Carousel from 'primevue/carousel'
import Button from 'primevue/button'
import phoneImage from '../assets/hero/phone.png'
import laptopImage from '../assets/hero/laptop.png'
import headphonesImage from '../assets/hero/headphones.png'

const activePage = ref(0)

const campaigns = [
  {
    id: 'phones',
    eyebrow: 'YENİ NESİL, TAM SENLİK',
    title: 'Hayatın hızına\nayak uydur.',
    description: 'Yeni nesil akıllı telefonlarla her anın en iyi halini yakala.',
    offer: 'Seçili modellerde lansmana özel fırsatlar',
    action: 'Telefonları keşfet',
    image: phoneImage,
    visualLabel: 'Akıllı telefon',
    theme: 'campaign-phone',
  },
  {
    id: 'laptops',
    eyebrow: 'FİKRİNİ ÖZGÜR BIRAK',
    title: 'Büyük işler,\nhafif dokunuşlar.',
    description: 'İş, üretim ve oyun için güçlü dizüstü bilgisayar seçenekleri.',
    offer: 'Seçili bilgisayarlarda kaçırılmayacak fiyatlar',
    action: 'Bilgisayarları keşfet',
    image: laptopImage,
    visualLabel: 'Dizüstü bilgisayar',
    theme: 'campaign-laptop',
  },
  {
    id: 'headphones',
    eyebrow: 'KENDİ RİTMİNİ BUL',
    title: 'Dünyayı kıs,\nsesi aç.',
    description: 'Günün her anına eşlik edecek kulaklıklarla kendi alanını yarat.',
    offer: 'Favori ses ürünlerinde özel fırsatlar',
    action: 'Kulaklıkları keşfet',
    image: headphonesImage,
    visualLabel: 'Kulaklık',
    theme: 'campaign-audio',
  },
]
</script>

<template>
  <section class="hero-section" aria-label="Yıldıztek kampanyaları">
    <div class="section-heading">
      <div>
        <p class="section-kicker"><span></span> YILDIZTEK'TE ÖNE ÇIKANLAR</p>
        <h1>Teknoloji, tam sana göre.</h1>
      </div>
      <p class="section-note">İyi fikirler, doğru teknolojiyle başlar.</p>
    </div>

    <Carousel
      :value="campaigns"
      v-model:page="activePage"
      :num-visible="1"
      :num-scroll="1"
      :circular="true"
      :autoplay-interval="6000"
      :show-navigators="true"
      :show-indicators="true"
      class="campaign-carousel"
      aria-label="Kampanyalar arasında gezin"
    >
      <template #item="{ data }">
        <article class="campaign-slide" :class="data.theme" :aria-labelledby="`campaign-${data.id}`">
          <div class="campaign-copy">
            <p class="campaign-eyebrow"><span></span>{{ data.eyebrow }}</p>
            <h2 :id="`campaign-${data.id}`">{{ data.title }}</h2>
            <p class="campaign-description">{{ data.description }}</p>
            <div class="campaign-offer">
              <i class="pi pi-sparkles" aria-hidden="true"></i>
              <span>{{ data.offer }}</span>
            </div>
            <Button class="campaign-action" :label="data.action" icon="pi pi-arrow-right" icon-pos="right" />
          </div>

          <div class="campaign-art">
            <div class="art-orbit orbit-one"></div>
            <div class="art-orbit orbit-two"></div>
            <div class="art-stamp"><i class="pi pi-star-fill" aria-hidden="true"></i> YILDIZTEK SEÇİMİ</div>
            <img class="campaign-product-image" :src="data.image" :alt="data.visualLabel" />
            <div class="art-index">0{{ campaigns.findIndex((campaign) => campaign.id === data.id) + 1 }} <span>/ 03</span></div>
          </div>

          <span class="campaign-watermark" aria-hidden="true">Y</span>
        </article>
      </template>
    </Carousel>

    <nav class="campaign-previews" aria-label="Kampanya önizlemeleri">
      <button
        v-for="(campaign, index) in campaigns"
        :key="campaign.id"
        class="campaign-preview"
        :class="{ 'is-active': activePage === index }"
        type="button"
        :aria-label="`${campaign.eyebrow}: ${campaign.visualLabel}`"
        :aria-current="activePage === index ? 'true' : undefined"
        @click="activePage = index"
      >
        <img :src="campaign.image" :alt="campaign.visualLabel" />
        <span>{{ campaign.eyebrow }}</span>
        <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
      </button>
    </nav>

    <div class="carousel-caption" aria-hidden="true">
      <span class="caption-line"></span>
      <span>Her gün yeni bir keşif</span>
      <i class="pi pi-sparkles"></i>
    </div>
  </section>
</template>

<style scoped>
.hero-section {
  width: min(100%, 1240px);
  margin-inline: auto;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.section-kicker,
.campaign-eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  color: #77716c;
  font-size: 11px;
  font-weight: 750;
}

.section-kicker span,
.campaign-eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f97316;
}

.section-heading h1 {
  margin: 7px 0 0;
  color: #272625;
  font-size: clamp(24px, 3vw, 34px);
  font-weight: 720;
  line-height: 1.15;
}

.section-note {
  margin: 0 0 3px;
  color: #77716c;
  font-size: 13px;
}

.campaign-carousel {
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 18px 48px rgb(52 43 34 / 10%);
}

.campaign-slide {
  position: relative;
  display: grid;
  height: 430px;
  min-height: 0;
  grid-template-columns: 1fr 0.94fr;
  grid-template-rows: minmax(0, 1fr);
  overflow: hidden;
  isolation: isolate;
}

.campaign-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 54px clamp(32px, 6vw, 88px);
}

.campaign-eyebrow {
  color: #8a6250;
  letter-spacing: 0;
}

.campaign-slide h2 {
  margin: 22px 0 13px;
  color: #272625;
  font-size: clamp(38px, 5vw, 62px);
  font-weight: 740;
  line-height: 1.02;
  white-space: pre-line;
}

.campaign-description {
  max-width: 400px;
  margin: 0;
  color: #605b57;
  font-size: 15px;
  line-height: 1.7;
}

.campaign-offer {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 21px;
  color: #524c47;
  font-size: 12px;
  font-weight: 650;
}

.campaign-offer i {
  color: #f97316;
}

.campaign-action {
  min-height: 46px;
  gap: 12px;
  margin-top: 28px;
  padding: 0 19px;
  border-color: #f97316;
  border-radius: 5px;
  color: #fff;
  background: #f97316;
  font-size: 13px;
  font-weight: 700;
}

.campaign-action:hover {
  border-color: #e96308;
  background: #e96308;
}

.campaign-art {
  position: relative;
  display: grid;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  place-items: center;
}

.campaign-product-image {
  position: relative;
  z-index: 1;
  display: block;
  width: min(78%, 390px);
  aspect-ratio: 1;
  object-fit: contain;
  object-position: center;
  filter: drop-shadow(0 22px 24px rgb(34 31 28 / 18%));
}

.art-orbit {
  position: absolute;
  width: 330px;
  aspect-ratio: 1;
  border: 1px solid rgb(249 115 22 / 23%);
  border-radius: 50%;
}

.orbit-one {
  transform: scaleX(1.38) rotate(-23deg);
}

.orbit-two {
  width: 410px;
  transform: scaleX(1.15) rotate(34deg);
}

.art-index {
  position: absolute;
  right: 12%;
  bottom: 10%;
  color: #39332e;
  font-size: 13px;
  font-weight: 750;
}

.art-index span {
  color: #938a82;
  font-weight: 500;
}

.campaign-watermark {
  position: absolute;
  z-index: -1;
  right: 5%;
  bottom: -27%;
  color: rgb(249 115 22 / 8%);
  font-size: 450px;
  font-weight: 800;
  line-height: 1;
}

.campaign-phone {
  background: linear-gradient(112deg, #fff8f1 0%, #fff1e5 54%, #f6d8c1 100%);
}

.campaign-phone .campaign-art {
  background: radial-gradient(ellipse at 54% 50%, #fff 0%, #f9e1d0 54%, #f3cfb9 100%);
}

.campaign-laptop {
  background: linear-gradient(112deg, #f8f8f6 0%, #f0f0ec 54%, #dadbd7 100%);
}

.campaign-laptop .campaign-art {
  background: radial-gradient(ellipse at 48% 51%, #fff 0%, #e8e9e5 57%, #d2d4d0 100%);
}

.campaign-audio {
  background: linear-gradient(112deg, #fff8ef 0%, #f8ede0 54%, #e9d8c4 100%);
}

.campaign-audio .campaign-art {
  background: radial-gradient(ellipse at 52% 50%, #fff 0%, #eee0cf 57%, #e0cdb8 100%);
}

.carousel-caption {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 19px;
  color: #77716c;
  font-size: 11px;
  font-weight: 600;
}

.campaign-previews {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 15px;
}

.campaign-preview {
  display: flex;
  min-width: 0;
  min-height: 76px;
  align-items: center;
  gap: 12px;
  padding: 8px 13px;
  border: 1px solid #e8e3dd;
  border-radius: 7px;
  color: #4a4540;
  background: rgb(255 255 255 / 84%);
  cursor: pointer;
  text-align: left;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease,
    background-color 160ms ease;
}

.campaign-preview:hover {
  border-color: rgb(249 115 22 / 55%);
  background: #fff;
}

.campaign-preview.is-active {
  border-color: #f97316;
  box-shadow: 0 0 0 1px #f97316;
  background: #fffaf6;
}

.campaign-preview img {
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  border-radius: 4px;
  background: #fff8f1;
  object-fit: contain;
}

.campaign-preview span {
  min-width: 0;
  flex: 1;
  color: #4d4741;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
}

.campaign-preview > i {
  color: #f97316;
  font-size: 12px;
}

.campaign-preview:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.caption-line {
  width: 28px;
  height: 2px;
  background: #f97316;
}

.carousel-caption i {
  color: #f97316;
  font-size: 11px;
}

:deep(.p-carousel-prev-button),
:deep(.p-carousel-next-button) {
  position: absolute;
  z-index: 2;
  top: 50%;
  width: 42px;
  height: 42px;
  border: 1px solid rgb(45 39 34 / 12%);
  border-radius: 50%;
  color: #34302c;
  background: rgb(255 255 255 / 90%);
  box-shadow: 0 4px 14px rgb(36 30 25 / 12%);
  transform: translateY(-50%);
  transition: color 150ms ease, background 150ms ease;
}

:deep(.p-carousel-prev-button) {
  left: 18px;
}

:deep(.p-carousel-next-button) {
  right: 18px;
}

:deep(.p-carousel-prev-button:hover),
:deep(.p-carousel-next-button:hover) {
  border-color: #f97316;
  color: #fff;
  background: #f97316;
}

:deep(.p-carousel-indicator-list) {
  position: absolute;
  z-index: 2;
  bottom: 19px;
  left: 50%;
  gap: 7px;
  padding: 0;
  transform: translateX(-50%);
}

:deep(.p-carousel-indicator-button) {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(58 48 39 / 25%);
  transition: width 180ms ease, background 180ms ease;
}

:deep(.p-carousel-indicator.p-carousel-indicator-active .p-carousel-indicator-button) {
  width: 25px;
  border-radius: 99px;
  background: #f97316;
}

@media (max-width: 760px) {
  .section-note {
    display: none;
  }

  .campaign-slide {
    height: 650px;
    min-height: 0;
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr) 300px;
  }

  .campaign-previews {
    gap: 8px;
  }

  .campaign-preview {
    min-height: 66px;
    gap: 7px;
    padding: 6px;
  }

  .campaign-preview img {
    width: 42px;
    height: 42px;
  }

  .campaign-preview span {
    font-size: 10px;
  }

  .campaign-preview > i {
    display: none;
  }

  .campaign-copy {
    justify-content: flex-start;
    padding: 40px 34px 0;
  }

  .campaign-slide h2 {
    margin-top: 15px;
    font-size: clamp(37px, 9vw, 54px);
  }

  .campaign-description {
    max-width: 450px;
    font-size: 14px;
  }

  .campaign-offer {
    margin-top: 14px;
  }

  .campaign-action {
    min-height: 42px;
    margin-top: 19px;
  }

  .campaign-art {
    height: 300px;
    min-height: 0;
  }

  .campaign-product-image {
    width: min(70%, 300px);
  }

  .orbit-one {
    width: 220px;
  }

  .orbit-two {
    width: 290px;
  }

  .art-index {
    right: 9%;
    bottom: 8%;
  }

  .campaign-watermark {
    right: 0;
    bottom: -45%;
    font-size: 320px;
  }

  :deep(.p-carousel-prev-button),
  :deep(.p-carousel-next-button) {
    top: auto;
    bottom: 15px;
    width: 34px;
    height: 34px;
    transform: none;
  }

  :deep(.p-carousel-prev-button) {
    left: 15px;
  }

  :deep(.p-carousel-next-button) {
    right: 15px;
  }

  :deep(.p-carousel-indicator-list) {
    bottom: 27px;
  }
}

@media (max-width: 420px) {
  .section-heading h1 {
    font-size: 25px;
  }

  .campaign-slide {
    height: 660px;
    grid-template-rows: minmax(0, 1fr) 300px;
  }

  .campaign-copy {
    padding-inline: 25px;
  }

  .campaign-art {
    height: 300px;
  }

  .campaign-product-image {
    width: min(76%, 290px);
  }

}
</style>