import { watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useFavoritesStore } from '~/stores/favorites'

export default defineNuxtPlugin((nuxtApp) => {
  const auth = useAuthStore()
  const favorites = useFavoritesStore()
  function start() {
    const stop = watch(
      () => (auth.isInitialized ? (auth.user?.uid ?? null) : undefined),
      () => void favorites.connect(),
      { immediate: true, flush: 'sync' },
    )
    nuxtApp.vueApp.onUnmount(() => {
      stop()
      favorites.disconnect()
    })
  }
  nuxtApp.hook('app:mounted', () => {
    if (nuxtApp.isHydrating) nuxtApp.hooks.hookOnce('app:suspense:resolve', start)
    else start()
  })
})
