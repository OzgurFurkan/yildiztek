import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin((nuxtApp) => {
  // Pinia and the asynchronous Firebase plugin have both finished at this point.
  nuxtApp.hook('app:created', () => useAuthStore().initialize())
})
