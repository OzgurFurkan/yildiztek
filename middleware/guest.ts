export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = await useRouteSession()
  if (auth.user) return navigateTo(to.query.devam === 'sepet' ? '/sepet' : '/', { replace: true })
})
