export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const auth = await useRouteSession()
  if (!auth.user) return navigateTo('/giris', { replace: true })
  if (auth.adminStatus === 'checking') {
    await new Promise<void>((resolve) => {
      watch(
        () => auth.adminStatus,
        () => resolve(),
        { once: true },
      )
    })
  } else {
    await auth.checkAdmin()
  }
  // A transient failure uses the existing retry view. It cannot render the dashboard.
  if (auth.adminStatus === 'denied') return navigateTo('/hesabim', { replace: true })
})
