import { authMessage, useAuthStore } from '~/stores/auth'

export function useEmailAuth() {
  const store = useAuthStore()
  const app = useNuxtApp()

  // Pinia DevTools records action arguments. Keep credentials and SDK results here.
  async function authenticate(
    mode: 'login' | 'register',
    email: string,
    password: string,
  ): Promise<boolean> {
    const auth = app.$firebaseAuth
    if (!import.meta.client || !auth || !store.beginOperation()) return false

    try {
      const { signInWithEmailAndPassword, createUserWithEmailAndPassword } =
        await import('firebase/auth')
      const submit = mode === 'login' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
      await submit(auth, email.trim(), password)
      return store.finishOperation(null)
    } catch (cause) {
      return store.finishOperation(authMessage(cause))
    }
  }

  return {
    login: (email: string, password: string) => authenticate('login', email, password),
    register: (email: string, password: string) => authenticate('register', email, password),
  }
}
