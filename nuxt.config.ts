import Aura from '@primeuix/themes/aura'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@primevue/nuxt-module'],
  css: ['~/assets/css/global.css', 'primeicons/primeicons.css'],
  runtimeConfig: {
    public: {
      PRIMEUI_LICENSE: '',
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