<script setup>
import { RouterLink } from 'vue-router'
import robotVacuumImage from '../assets/campaigns/robot-vacuum.png'
import gameConsoleImage from '../assets/campaigns/game-console.png'
import smartwatchImage from '../assets/campaigns/smartwatch.png'
import televisionImage from '../assets/campaigns/television.png'
import coffeeMachineImage from '../assets/campaigns/coffee-machine.png'
import stickVacuumImage from '../assets/campaigns/stick-vacuum.png'

const campaigns = [
  {
    id: 'robot-vacuum',
    title: 'Robot süpürgeler',
    description: 'Temizliği akıllı çözümlerle kolaylaştır.',
    image: robotVacuumImage,
    imageAlt: 'Robot süpürge ve şarj istasyonu',
    detail: 'Kampanyayı incele',
    theme: 'campaign-robot',
  },
  {
    id: 'game-console',
    title: 'Oyun konsolları',
    description: 'Yeni nesil oyun deneyimine hazır ol.',
    image: gameConsoleImage,
    imageAlt: 'Oyun konsolu ve kontrolcü',
    detail: 'Oyun fırsatlarını incele',
    theme: 'campaign-gaming',
  },
  {
    id: 'smartwatch',
    title: 'Akıllı saatler',
    description: 'Gününü takip et, ritmini yakala.',
    image: smartwatchImage,
    imageAlt: 'Siyah akıllı saat',
    detail: 'Saatleri incele',
    theme: 'campaign-watch',
  },
  {
    id: 'television',
    title: 'Televizyonlar',
    description: 'Eğlenceyi daha büyük ve canlı yaşa.',
    image: televisionImage,
    imageAlt: 'Geniş ekran televizyon',
    detail: 'TV fırsatlarını incele',
    theme: 'campaign-tv',
  },
  {
    id: 'coffee-machine',
    title: 'Kahve makineleri',
    description: 'Kahve molana barista dokunuşu kat.',
    image: coffeeMachineImage,
    imageAlt: 'Espresso kahve makinesi',
    detail: 'Makineleri incele',
    theme: 'campaign-coffee',
  },
  {
    id: 'stick-vacuum',
    title: 'Kablosuz süpürgeler',
    description: 'Özgürce hareket et, güçlü temizliğin keyfini çıkar.',
    image: stickVacuumImage,
    imageAlt: 'Kablosuz dikey süpürge',
    detail: 'Süpürgeleri incele',
    theme: 'campaign-stick-vacuum',
  },
]
</script>

<template>
  <section class="campaign-showcase" aria-labelledby="campaign-showcase-title">
    <div class="section-heading">
      <div>
        <p class="section-eyebrow"><span></span> YILDIZTEK'TE FIRSATLAR</p>
        <h2 id="campaign-showcase-title">Teknolojide öne çıkanlar</h2>
      </div>
      <span class="campaign-count">01 <span>/</span> 06</span>
    </div>

    <div class="campaign-grid">
      <RouterLink
        v-for="(campaign, index) in campaigns"
        :key="campaign.id"
        class="campaign-card"
        :class="campaign.theme"
        :to="{ name: 'category', params: { slug: campaign.id } }"
        :aria-label="`${campaign.title} kategorisini incele`"
      >
        <div class="campaign-visual">
          <span class="visual-index">0{{ index + 1 }}</span>
          <span class="visual-orbit orbit-large"></span>
          <span class="visual-orbit orbit-small"></span>
          <img :src="campaign.image" :alt="campaign.imageAlt" />
          <span class="visual-brand"><i class="pi pi-star-fill" aria-hidden="true"></i> YILDIZTEK</span>
        </div>

        <div class="campaign-info">
          <h3>{{ campaign.title }}</h3>
          <p>{{ campaign.description }}</p>
          <div class="campaign-detail" aria-hidden="true">
            <span>{{ campaign.detail }}</span>
            <i class="pi pi-arrow-up-right"></i>
          </div>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.campaign-showcase {
  width: min(100%, 1240px);
  margin: 52px auto 0;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 19px;
}

.section-eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  color: #77716c;
  font-size: 11px;
  font-weight: 750;
}

.section-eyebrow span {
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

.campaign-count {
  color: #39332e;
  font-size: 12px;
  font-weight: 750;
}

.campaign-count span {
  padding-inline: 3px;
  color: #b7afa7;
}

.campaign-grid {
  display: grid;
  grid-auto-rows: 1fr;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
}

.campaign-card {
  display: flex;
  min-width: 0;
  min-height: 355px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e8e3dd;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 4px 14px rgb(46 38 31 / 3%);
  color: inherit;
  text-decoration: none;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

.campaign-card:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.campaign-card:hover {
  transform: translateY(-4px);
  border-color: rgb(249 115 22 / 48%);
  box-shadow: 0 14px 28px rgb(46 38 31 / 9%);
}

.campaign-visual {
  position: relative;
  display: grid;
  height: 225px;
  flex: 0 0 auto;
  overflow: hidden;
  place-items: center;
  isolation: isolate;
  background: linear-gradient(140deg, #fff8f1 0%, #fff2e8 60%, #f6e5d7 100%);
}

.campaign-visual img {
  position: relative;
  z-index: 1;
  width: 86%;
  height: 86%;
  object-fit: contain;
  filter: drop-shadow(0 13px 15px rgb(35 31 28 / 14%));
  transition: transform 220ms ease;
}

.campaign-card:hover .campaign-visual img {
  transform: scale(1.045);
}

.visual-orbit {
  position: absolute;
  z-index: -1;
  width: 190px;
  aspect-ratio: 1;
  border: 1px solid rgb(249 115 22 / 17%);
  border-radius: 50%;
}

.orbit-large {
  transform: scaleX(1.35) rotate(-23deg);
}

.orbit-small {
  width: 145px;
  transform: scaleX(1.2) rotate(28deg);
}

.visual-index {
  position: absolute;
  z-index: 2;
  top: 13px;
  left: 15px;
  color: rgb(77 65 54 / 45%);
  font-size: 10px;
  font-weight: 750;
}

.visual-brand {
  position: absolute;
  z-index: 2;
  right: 12px;
  bottom: 11px;
  display: flex;
  align-items: center;
  gap: 5px;
  color: rgb(77 65 54 / 68%);
  font-size: 8px;
  font-weight: 750;
}

.visual-brand i {
  color: #f97316;
  font-size: 9px;
}

.campaign-gaming .campaign-visual {
  background: linear-gradient(140deg, #f8f8f6 0%, #f0f0ec 60%, #dcdfdb 100%);
}

.campaign-watch .campaign-visual {
  background: linear-gradient(140deg, #fff9f3 0%, #f8eee5 60%, #ecdcca 100%);
}

.campaign-tv .campaign-visual {
  background: linear-gradient(140deg, #f8f8f6 0%, #eff0ed 60%, #d9dedb 100%);
}

.campaign-coffee .campaign-visual {
  background: linear-gradient(140deg, #fff8f1 0%, #f6eee5 60%, #e8d8c6 100%);
}

.campaign-stick-vacuum .campaign-visual {
  background: linear-gradient(140deg, #fff8f1 0%, #f5eee7 60%, #e5ddd4 100%);
}

.campaign-info {
  display: flex;
  min-height: 128px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  padding: 16px 17px 15px;
}

.campaign-info h3 {
  margin: 0;
  color: #2d2a27;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
}

.campaign-info p {
  margin: 7px 0 12px;
  color: #706963;
  font-size: 12px;
  line-height: 1.55;
}

.campaign-detail {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid #f0edea;
  color: #d95f0b;
  font-size: 10px;
  font-weight: 750;
}

.campaign-detail i {
  font-size: 11px;
}

@media (max-width: 900px) {
  .campaign-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (max-width: 600px) {
  .campaign-showcase {
    margin-top: 38px;
  }

  .section-heading h2 {
    font-size: 23px;
  }

  .campaign-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .campaign-card {
    min-height: 330px;
  }

  .campaign-visual {
    height: 205px;
  }
}
</style>