import { watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

export default defineNuxtPlugin((nuxtApp) => {
  const auth = useAuthStore()
  const cart = useCartStore()
  function start() {
    const stop = watch(
      () => (auth.isInitialized ? (auth.user?.uid ?? null) : undefined),
      () => void cart.connect(),
      { immediate: true, flush: 'sync' },
    )
    nuxtApp.vueApp.onUnmount(() => {
      stop()
      cart.disconnect()
    })
  }
  nuxtApp.hook('app:mounted', () => {
    if (nuxtApp.isHydrating) nuxtApp.hooks.hookOnce('app:suspense:resolve', start)
    else start()
  })
})
