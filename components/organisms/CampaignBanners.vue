<script setup lang="ts">
import { computed } from 'vue'
import type { Banner } from '~/types/catalog'

const props = defineProps<{ banners: Banner[] }>()

const banners = computed(() => props.banners.filter((banner) =>
  (banner?.id === 'phones' || banner?.id === 'laptops') &&
  banner.title && banner.action && /^\/kategori\/[a-z0-9-]+$/.test(banner.href),
).map((banner) => ({
  ...banner,
  ...(banner.id === 'phones' ? {
    eyebrow: 'AKILLI SEÇİM',
    description: 'Apple ve Samsung telefonları ekran ve işlemci özelliklerine göre karşılaştır.',
    icon: 'pi-mobile',
    visualVariant: 'banner-phone',
    theme: 'banner-renewed',
  } as const : {
    eyebrow: 'GÜCÜNÜ YÜKSELT',
    description: 'Apple ve ASUS modelleri arasından çalışma düzenine uygun bilgisayarı bul.',
    icon: 'pi-desktop',
    visualVariant: 'banner-laptop',
    theme: 'banner-computers',
  } as const),
})))
</script>

<template>
  <section v-if="banners.length" class="campaign-banners" aria-labelledby="campaign-banners-heading">
    <div class="section-heading">
      <div>
        <p class="section-kicker"><span></span> YILDIZTEK FIRSATLARI</p>
        <h2 id="campaign-banners-heading">İyi teknoloji, iyi fırsatlarla.</h2>
      </div>
    </div>

    <div class="banner-grid">
      <MoleculesCampaignBannerCard
        v-for="(banner, index) in banners"
        :key="banner.id"
        :action="banner.action"
        :href="banner.href"
        :description="banner.description"
        :eyebrow="banner.eyebrow"
        :icon="banner.icon"
        :index="`0${index + 1}`"
        :theme="banner.theme"
        :title="banner.title"
        :visual-variant="banner.visualVariant"
      />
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

.section-kicker {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  color: #77716c;
  font-size: 11px;
  font-weight: 750;
}

.section-kicker span {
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
}
</style>