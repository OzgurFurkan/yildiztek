import Aura from '@primeuix/themes/aura'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@primevue/nuxt-module'],
  css: ['~/assets/css/global.css', 'primeicons/primeicons.css'],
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
