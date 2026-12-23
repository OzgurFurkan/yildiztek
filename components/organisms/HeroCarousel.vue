<script setup lang="ts">
import { categoryPhoto } from '~/data/category-hero-products'
import { computed, onMounted, ref, watch } from 'vue'
import CampaignArtwork from '~/components/molecules/CampaignArtwork.vue'
import type { Campaign } from '~/types/catalog'

const props = defineProps<{ campaigns: Campaign[] }>()

interface HeroCampaign extends Campaign {
  eyebrow: string
  title: string
  description: string
  offer: string
  icon: string
  visualLabel: string
  artwork: 'hero-phone' | 'hero-laptop' | 'hero-audio'
}

function present(campaign: Campaign): HeroCampaign | undefined {
  if (!campaign?.title || !campaign.action || !/^\/kategori\/[a-z0-9-]+$/.test(campaign.href)) return
  switch (campaign.slug) {
    case 'phones':
      return { ...campaign, eyebrow: 'YENİ NESİL, TAM SENLİK', icon: 'pi-mobile',
        description: 'Yeni nesil akıllı telefonlarla her anın en iyi halini yakala.',
        offer: 'Apple ve Samsung modelleri', visualLabel: 'Akıllı telefon', artwork: 'hero-phone' }
    case 'laptops':
      return { ...campaign, eyebrow: 'FİKRİNİ ÖZGÜR BIRAK', icon: 'pi-desktop',
        description: 'İş, üretim ve oyun için dizüstü bilgisayar seçenekleri.',
        offer: 'MacBook, Vivobook ve Zenbook serileri', visualLabel: 'Dizüstü bilgisayar', artwork: 'hero-laptop' }
    case 'headphones':
      return { ...campaign, eyebrow: 'KENDİ RİTMİNİ BUL', icon: 'pi-headphones',
        description: 'Günün her anına eşlik edecek kulaklıklarla kendi alanını yarat.',
        offer: 'Sony, JBL ve Apple kulaklıklar', visualLabel: 'Kulaklık', artwork: 'hero-audio' }
    case 'television':
      return { ...campaign, eyebrow: 'EKRANINI SEÇ', icon: 'pi-desktop',
        description: 'Film, dizi ve oyun için farklı ekran boyutlarını karşılaştır.',
        offer: '4K OLED ve QLED modeller', visualLabel: 'Televizyon', artwork: 'hero-laptop' }
  }
}

const campaigns = computed(() => props.campaigns.map(present).filter((item): item is HeroCampaign => !!item))
const activeIndex = ref(0)

function showSlide(index: number): void {
  const count = campaigns.value.length
  if (count) activeIndex.value = (index + count) % count
}

function showNext(): void {
  showSlide(activeIndex.value + 1)
}

function showPrevious(): void {
  showSlide(activeIndex.value - 1)
}

onMounted(() => {
  watch(campaigns, (slides, _, onCleanup) => {
    activeIndex.value = 0
    if (slides.length < 2) return
    const timer = setInterval(showNext, 5100)
    onCleanup(() => clearInterval(timer))
  }, { immediate: true })
})
</script>

<template>
  <section v-if="campaigns.length" class="hero-section" aria-label="Yıldıztek kampanyaları">
    <div class="section-heading">
      <div>
        <p class="section-kicker"><span></span> YILDIZTEK'TE ÖNE ÇIKANLAR</p>
        <h1>Teknoloji, tam sana göre.</h1>
      </div>
      <p class="section-note">İyi fikirler, doğru teknolojiyle başlar.</p>
    </div>

    <div class="campaign-carousel" aria-label="Kampanyalar arasında gezin" aria-roledescription="carousel">
      <article
        v-for="(campaign, index) in campaigns"
        v-show="activeIndex === index"
        :key="campaign.slug"
        class="campaign-slide"
        :class="campaign.artwork"
        :aria-labelledby="`campaign-${campaign.slug}`"
        aria-roledescription="slide"
        :aria-label="`${index + 1} / ${campaigns.length}`"
      >
        <div class="campaign-copy">
          <p class="campaign-eyebrow"><span></span>{{ campaign.eyebrow }}</p>
          <h2 :id="`campaign-${campaign.slug}`">{{ campaign.title }}</h2>
          <p class="campaign-description">{{ campaign.description }}</p>
          <div class="campaign-offer">
            <i class="pi pi-sparkles" aria-hidden="true"></i>
            <span>{{ campaign.offer }}</span>
          </div>
          <Button
            class="campaign-action"
            :label="campaign.action"
            icon="pi pi-arrow-right"
            icon-pos="right"
            @click="navigateTo(campaign.href)"
          />
        </div>

        <div class="campaign-art">
          <CampaignArtwork
            :icon="campaign.icon"
            :photo="categoryPhoto(campaign.slug)"
            :eager="index === 0"
            :index="`0${index + 1} / 0${campaigns.length}`"
            :variant="campaign.artwork"
          />
        </div>

        <div v-if="campaigns.length > 1" class="carousel-controls">
          <Button
            class="carousel-arrow carousel-arrow-prev"
            icon="pi pi-angle-left"
            text
            rounded
            aria-label="Önceki kampanya"
            @click="showPrevious"
          />
          <div class="carousel-indicators" role="group" aria-label="Kampanya seçimi">
            <button
              v-for="(item, itemIndex) in campaigns"
              :key="item.slug"
              type="button"
              class="carousel-indicator"
              :class="{ 'is-active': activeIndex === itemIndex }"
              :aria-label="`${itemIndex + 1}. kampanyayı göster`"
              :aria-pressed="activeIndex === itemIndex"
              @click="showSlide(itemIndex)"
            ></button>
          </div>
          <Button
            class="carousel-arrow carousel-arrow-next"
            icon="pi pi-angle-right"
            text
            rounded
            aria-label="Sonraki kampanya"
            @click="showNext"
          />
        </div>
      </article>
    </div>

    <nav class="campaign-previews" aria-label="Kampanya önizlemeleri">
      <button
        v-for="(campaign, index) in campaigns"
        :key="campaign.slug"
        class="campaign-preview"
        :class="{ 'is-active': activeIndex === index }"
        type="button"
        :aria-label="`${campaign.eyebrow}: ${campaign.visualLabel}`"
        :aria-current="activeIndex === index ? 'true' : undefined"
        @click="showSlide(index)"
      >
        <span class="preview-icon"><i class="pi" :class="campaign.icon" aria-hidden="true"></i></span>
        <span>{{ campaign.eyebrow }}</span>
        <i class="pi pi-arrow-up-right preview-arrow" aria-hidden="true"></i>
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
  font-size: 32px;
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
  grid-template-columns: 1fr 0.94fr;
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
  padding: 48px clamp(32px, 6vw, 82px);
}

.campaign-eyebrow {
  color: #8a6250;
}

.campaign-slide h2 {
  margin: 22px 0 13px;
  color: #272625;
  font-size: 54px;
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
  padding-inline: 19px;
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
  min-width: 0;
  overflow: hidden;
}

.carousel-controls {
  position: absolute;
  z-index: 2;
  inset: 0;
  pointer-events: none;
}

.carousel-arrow {
  position: absolute;
  top: 50%;
  width: 42px;
  height: 42px;
  border: 1px solid rgb(45 39 34 / 12%);
  color: #34302c;
  background: rgb(255 255 255 / 90%);
  box-shadow: 0 4px 14px rgb(36 30 25 / 12%);
  pointer-events: auto;
  transform: translateY(-50%);
}

.carousel-arrow-prev {
  left: 18px;
}

.carousel-arrow-next {
  right: 18px;
}

.carousel-arrow:hover {
  color: #fff;
  background: #f97316;
}

.carousel-indicators {
  position: absolute;
  bottom: 17px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 7px;
  pointer-events: auto;
  transform: translateX(-50%);
}

.carousel-indicator {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 99px;
  background: rgb(58 48 39 / 25%);
  cursor: pointer;
  transition: width 180ms ease, background 180ms ease;
}

.carousel-indicator.is-active {
  width: 25px;
  background: #f97316;
}

.carousel-indicator:focus-visible {
  outline: 2px solid #262626;
  outline-offset: 3px;
}

.campaign-phone {
  background: linear-gradient(112deg, #fff8f1 0%, #fff1e5 54%, #f6d8c1 100%);
}

.campaign-laptop {
  background: linear-gradient(112deg, #f8f8f6 0%, #f0f0ec 54%, #dadbd7 100%);
}

.campaign-audio {
  background: linear-gradient(112deg, #fff8ef 0%, #f8ede0 54%, #e9d8c4 100%);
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

.caption-line {
  width: 28px;
  height: 2px;
  background: #f97316;
}

.carousel-caption i {
  color: #f97316;
  font-size: 11px;
}

.campaign-previews {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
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
  transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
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

.preview-icon {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 5px;
  color: #d65b0c;
  background: #fff2e8;
  font-size: 22px;
}

.campaign-preview > span:nth-child(2) {
  min-width: 0;
  flex: 1;
  color: #4d4741;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
}

.preview-arrow {
  color: #f97316;
  font-size: 12px;
}

@media (max-width: 900px) {
  .campaign-slide h2 {
    font-size: 46px;
  }
}

@media (max-width: 760px) {
  .section-note {
    display: none;
  }

  .campaign-slide {
    height: 650px;
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr) 300px;
  }

  .campaign-copy {
    justify-content: flex-start;
    padding: 40px 34px 0;
  }

  .carousel-arrow {
    top: auto;
    bottom: calc((300px - 42px) / 2);
    transform: none;
  }

  .campaign-slide h2 {
    margin-top: 15px;
    font-size: 48px;
  }

  .campaign-previews {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .campaign-preview {
    min-height: 66px;
    gap: 7px;
    padding: 6px;
  }

  .preview-icon {
    width: 42px;
    height: 42px;
    font-size: 19px;
  }

  .preview-arrow {
    display: none;
  }
}

@media (max-width: 520px) {
  .section-heading h1 {
    font-size: 27px;
  }

  .campaign-slide {
    height: 600px;
    grid-template-rows: minmax(0, 1fr) 245px;
  }

  .campaign-copy {
    padding: 32px 24px 0;
  }

  .carousel-arrow {
    bottom: calc((245px - 42px) / 2);
  }

  .campaign-slide h2 {
    font-size: 38px;
  }

  .campaign-description {
    font-size: 14px;
  }

  .campaign-previews {
    grid-template-columns: 1fr;
  }

  .campaign-preview {
    min-height: 54px;
    padding-inline: 10px;
  }

  .preview-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }
}
</style>