import { useAuthStore } from '~/stores/auth'

// Firebase's first token notification can arrive after initialize() returns.
export async function useRouteSession() {
  const auth = useAuthStore()
  await auth.initialize()
  if (!auth.isInitialized) {
    await new Promise<void>((resolve) => {
      watch(
        () => auth.isInitialized,
        () => resolve(),
        { once: true },
      )
    })
  }
  return auth
}
