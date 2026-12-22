import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

declare module '#app' {
  interface NuxtApp {
    readonly $firebaseAuth?: Auth
    readonly $firestore?: Firestore
  }
}

export default defineNuxtPlugin(async (nuxtApp) => {
  const { firebase } = useRuntimeConfig().public
  if (!firebase) return
  const required = [firebase.apiKey, firebase.authDomain, firebase.projectId, firebase.appId]
  if (required.some((value) => typeof value !== 'string' || !value.trim())) return

  let app: FirebaseApp
  try {
    const { getApps, initializeApp } = await import('firebase/app')
    const existing = getApps().find((candidate) => candidate.name === '[DEFAULT]')
    app = existing ?? initializeApp(firebase)
  } catch {
    console.warn('Firebase başlatılamadı. Uygulama Firebase hizmetleri olmadan devam ediyor.')
    return
  }

  await Promise.all([
    import('firebase/auth')
      .then(({ getAuth }) => nuxtApp.provide('firebaseAuth', getAuth(app)))
      .catch(() => console.warn('Firebase Auth başlatılamadı.')),
    import('firebase/firestore')
      .then(({ getFirestore }) => nuxtApp.provide('firestore', getFirestore(app)))
      .catch(() => console.warn('Cloud Firestore başlatılamadı.')),
  ])
})
