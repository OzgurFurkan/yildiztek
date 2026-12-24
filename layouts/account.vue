<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from '#imports'

const route = useRoute()
const links = [
  { to: '/hesabim', label: 'Hesabım', icon: 'pi-user' },
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'pi-shopping-bag' },
  { to: '/hesabim/favoriler', label: 'Favorilerim', icon: 'pi-heart' },
  { to: '/hesabim/yorumlarim', label: 'Yorumlarım', icon: 'pi-comment' },
  { to: '/adreslerim', label: 'Adreslerim', icon: 'pi-map-marker' },
]
// Longest match wins, so an order detail highlights "Siparişlerim" rather than "Hesabım".
const active = computed(
  () =>
    links
      .filter(({ to }) => route.path === to || route.path.startsWith(to + '/'))
      .sort((a, b) => b.to.length - a.to.length)[0]?.to,
)
</script>

<template>
  <OrganismsAppHeader />
  <div class="account">
    <nav aria-label="Hesap menüsü">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        :class="{ active: active === link.to }"
        :aria-current="active === link.to ? 'page' : undefined"
      >
        <i class="pi" :class="link.icon" aria-hidden="true" />{{ link.label }}
      </NuxtLink>
    </nav>
    <div class="content">
      <slot />
    </div>
  </div>
  <OrganismsAppFooter />
</template>

<style scoped>
.account {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  width: min(100% - 32px, 1240px);
  margin-inline: auto;
}
nav {
  display: grid;
  gap: 6px;
  margin-top: 32px;
  padding: 12px;
  border: 1px solid var(--yildiztek-border);
  border-radius: 14px;
  background: var(--yildiztek-surface);
}
nav a {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  color: var(--yildiztek-action-text);
  font-weight: 600;
  text-decoration: none;
}
nav a:hover {
  background: var(--yildiztek-orange-soft);
}
nav a.active {
  color: var(--yildiztek-charcoal);
  background: var(--yildiztek-orange);
}
@media (max-width: 760px) {
  .account {
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    gap: 0;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    margin: 16px 12px 0;
  }
  nav a {
    flex: 1 1 auto;
    justify-content: center;
    padding: 10px;
  }
}
</style>
