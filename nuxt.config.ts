import Aura from '@primeuix/themes/aura'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@primevue/nuxt-module'],
  css: ['~/assets/css/global.css', 'primeicons/primeicons.css'],
  // Only public information pages are static. Catalog and stock data must stay fresh.
  nitro: { prerender: { crawlLinks: false } },
  routeRules: {
    '/': { ssr: true, prerender: false },
    '/arama': { ssr: true, prerender: false },
    '/kategori/**': { ssr: true, prerender: false },
    '/urun/**': { ssr: true, prerender: false },
    '/markalar': { ssr: true, prerender: false },
    '/marka/**': { ssr: true, prerender: false },
    '/kampanyalar': { ssr: true, prerender: false },
    '/kampanya/**': { ssr: true, prerender: false },
    '/giris': { ssr: true, prerender: false },
    '/kayit': { ssr: true, prerender: false },
    '/sifremi-unuttum': { ssr: true, prerender: false },
    '/hakkimizda': { prerender: true },
    '/sss': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik-politikasi': { prerender: true },
    '/iade-kosullari': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    // Auth state and local carts are restored by browser plugins.
    '/hesabim': { ssr: false, prerender: false },
    '/hesabim/**': { ssr: false, prerender: false },
    '/sepet': { ssr: false, prerender: false },
    '/siparis-tamamla': { ssr: false, prerender: false },
    '/admin': { ssr: false, prerender: false },
    '/adreslerim': { ssr: false, prerender: false },
    '/primevue-test': { prerender: false },
  },
  runtimeConfig: {
    public: {
      apiBase: 'http://127.0.0.1:3001/api',
      PRIMEUI_LICENSE: '',
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        appId: '',
      },
    },
  },
  primevue: {
    options: {
      theme: {
        preset: Aura,
      },
    },
  },
  experimental: {
    appManifest: false,
  },
  typescript: {
    strict: true,
    typeCheck: true,
  },
})
