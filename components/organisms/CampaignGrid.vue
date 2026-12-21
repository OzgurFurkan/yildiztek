<script setup lang="ts">
import { computed } from 'vue'
import type { CatalogCategory, Category } from '~/types/catalog'

const props = defineProps<{ categories: CatalogCategory[] }>()
const categories = computed(() => props.categories.filter((category): category is Category =>
  Boolean(category?.slug && category.name && category.campaignCard?.theme &&
    category.campaignCard.description && category.campaignCard.detail),
))
</script>

<template>
  <section v-if="categories.length" id="kategoriler" class="campaign-showcase" aria-labelledby="campaign-showcase-title">
    <div class="section-heading">
      <div>
        <p class="section-eyebrow"><span></span> YILDIZTEK'TE FIRSATLAR</p>
        <h2 id="campaign-showcase-title">Teknolojide öne çıkanlar</h2>
      </div>
      <span class="campaign-count">01 <span>/</span> {{ String(categories.length).padStart(2, '0') }}</span>
    </div>

    <div class="campaign-grid">
      <MoleculesCampaignCategoryCard
        v-for="(category, index) in categories"
        :key="category.slug"
        :category="category"
        :index="index"
      />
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
}
</style>