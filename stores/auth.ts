import type { Unsubscribe } from 'firebase/auth'
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'

interface AuthUser {
  uid: string
  email: string | null
}

const unavailable = 'Oturum hizmeti şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.'

export function authMessage(cause: unknown) {
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : null
  switch (code) {
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.'
    case 'auth/missing-password':
      return 'Şifrenizi girin.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Şifreniz güvenlik koşullarını karşılamıyor. Daha güçlü bir şifre seçin.'
    case 'auth/invalid-credential':
    case 'auth/user-disabled':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Giriş yapılamadı. E-posta adresinizi ve şifrenizi kontrol edin.'
    case 'auth/email-already-in-use':
      return 'Kayıt tamamlanamadı. Bilgilerinizi kontrol edin veya giriş yapmayı deneyin.'
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Lütfen bir süre sonra tekrar deneyin.'
    case 'auth/network-request-failed':
      return 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.'
    default:
      return unavailable
  }
}

export const useAuthStore = defineStore('auth', () => {
  const nuxtApp = useNuxtApp()
  const user = ref<AuthUser | null>(null)
  const isAuthenticated = computed(() => user.value !== null)
  const isLoading = ref(false)
  const isInitialized = ref(false)
  const error = ref<string | null>(null)
  let unsubscribe: Unsubscribe | undefined

  onScopeDispose(() => unsubscribe?.())

  async function initialize(): Promise<void> {
    if (!import.meta.client || isInitialized.value || isLoading.value || unsubscribe) return
    const auth = nuxtApp.$firebaseAuth
    if (!auth) {
      error.value = unavailable
      isInitialized.value = true
      return
    }

    isLoading.value = true
    try {
      const { onAuthStateChanged } = await import('firebase/auth')
      unsubscribe = onAuthStateChanged(auth, (current) => {
        user.value = current ? { uid: current.uid, email: current.email } : null
        if (!isInitialized.value) {
          isInitialized.value = true
          isLoading.value = false
        }
      })
    } catch (cause) {
      error.value = authMessage(cause)
      isInitialized.value = true
      isLoading.value = false
    }
  }

  function beginOperation(): boolean {
    if (isLoading.value) return false
    if (!import.meta.client || !nuxtApp.$firebaseAuth || !isInitialized.value || !unsubscribe) {
      error.value = unavailable
      return false
    }
    isLoading.value = true
    error.value = null
    return true
  }

  function finishOperation(message: ReturnType<typeof authMessage> | null): boolean {
    error.value = message
    isLoading.value = false
    return message === null
  }

  async function logout(): Promise<boolean> {
    const auth = nuxtApp.$firebaseAuth
    if (!auth || !beginOperation()) return false
    try {
      const { signOut } = await import('firebase/auth')
      await signOut(auth)
      return finishOperation(null)
    } catch (cause) {
      return finishOperation(authMessage(cause))
    }
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    initialize,
    beginOperation,
    finishOperation,
    logout,
  }
})
