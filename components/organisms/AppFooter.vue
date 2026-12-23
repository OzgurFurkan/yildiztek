<template>
  <footer>
    <div>
      <AtomsBrandLogo />
      <nav aria-label="Alt menü">
        <NuxtLink to="/markalar">Markalar</NuxtLink
        ><NuxtLink to="/kampanyalar">Kampanyalar</NuxtLink>
        <NuxtLink to="/hakkimizda">Hakkımızda</NuxtLink>
        <NuxtLink to="/sss">Sıkça sorulan sorular</NuxtLink>
        <NuxtLink to="/iletisim">İletişim</NuxtLink>
        <NuxtLink to="/gizlilik-politikasi">Gizlilik politikası</NuxtLink>
        <NuxtLink to="/iade-kosullari">İade koşulları</NuxtLink>
        <NuxtLink to="/kullanim-kosullari">Kullanım koşulları</NuxtLink>
        <NuxtLink to="/gorsel-kaynaklari">Görsel kaynakları</NuxtLink>
      </nav>
    </div>
  </footer>
</template>
<style scoped>
footer {
  background: white;
  border-top: 1px solid var(--yildiztek-border);
}
footer div {
  max-width: 1288px;
  padding: 28px 24px;
  margin: auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
}
nav {
  display: flex;
  flex: 1 1 600px;
  flex-wrap: wrap;
  gap: 16px 22px;
}
nav a {
  color: var(--yildiztek-charcoal);
  font-size: 14px;
  text-decoration: none;
}
nav a:hover,
nav a:focus-visible {
  color: #a34200;
  text-decoration: underline;
}
</style>
