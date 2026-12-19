import Aura from '@primeuix/themes/aura'

export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@primevue/nuxt-module'],
  css: ['primeicons/primeicons.css'],
  primevue: {
    options: {
      theme: {
        preset: Aura,
      },
    },
  },
  typescript: {
    strict: true,
    typeCheck: true,
  },
})