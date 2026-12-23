export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = await useRouteSession()
  if (!auth.user)
    return navigateTo(to.path === '/siparis-tamamla' ? '/giris?devam=sepet' : '/giris', {
      replace: true,
    })
})
