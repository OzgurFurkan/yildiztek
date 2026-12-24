import { authMessage, useAuthStore } from '~/stores/auth'
import { computed, ref, watch } from 'vue'
import { displayNameError, ensureUserProfile } from '~/utils/userProfile'

export function useEmailAuth() {
  const store = useAuthStore()
  const app = useNuxtApp()
  const pending = ref<{ uid: string; name: string } | null>(null)
  const needsRetry = computed(() => pending.value !== null)

  watch(
    () => store.user?.uid,
    (uid) => {
      if (pending.value && pending.value.uid !== uid) pending.value = null
    },
  )

  async function saveProfile(profile: { uid: string; name: string }): Promise<boolean> {
    const active = () => app.$firebaseAuth?.currentUser?.uid === profile.uid
    if (!active()) return false
    try {
      if (!app.$firestore) throw new Error('Firestore unavailable')
      await ensureUserProfile(app.$firestore, profile.uid, profile.name)
      pending.value = null
      return active()
    } catch {
      pending.value = active() ? profile : null
      return false
    }
  }

  // Pinia DevTools records action arguments. Keep credentials and SDK results here.
  async function authenticate(
    mode: 'login' | 'register',
    email: string,
    password: string,
    name = '',
  ): Promise<boolean> {
    if (mode === 'register' && displayNameError(name)) return false
    const auth = app.$firebaseAuth
    if (!import.meta.client || !auth || !store.beginOperation()) return false

    try {
      const { signInWithEmailAndPassword, createUserWithEmailAndPassword } =
        await import('firebase/auth')
      const submit = mode === 'login' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
      const { user } = await submit(auth, email.trim(), password)
      const candidate = mode === 'register' ? name : (user.displayName ?? '')
      const ok = await saveProfile({
        uid: user.uid,
        name: displayNameError(candidate) ? 'Kullanıcı' : candidate.trim(),
      })
      store.finishOperation(null)
      return ok
    } catch (cause) {
      return store.finishOperation(authMessage(cause))
    }
  }

  // Succeeds for unknown addresses too, so the form cannot reveal which accounts exist.
  async function resetPassword(email: string): Promise<boolean> {
    const auth = app.$firebaseAuth
    if (!import.meta.client || !auth || !store.beginOperation()) return false
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth')
      auth.languageCode = 'tr'
      await sendPasswordResetEmail(auth, email.trim())
      return store.finishOperation(null)
    } catch (cause) {
      const unknown =
        cause && typeof cause === 'object' && 'code' in cause && cause.code === 'auth/user-not-found'
      return store.finishOperation(unknown ? null : authMessage(cause))
    }
  }

  return {
    resetPassword,
    login: (email: string, password: string) => authenticate('login', email, password),
    register: (email: string, password: string, name: string) =>
      authenticate('register', email, password, name),
    needsRetry,
    retryProfile: () => (pending.value ? saveProfile(pending.value) : Promise.resolve(false)),
  }
}
