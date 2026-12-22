import type { Auth } from 'firebase/auth'

declare module '#app' {
  interface NuxtApp {
    readonly $firebaseAuth?: Auth
  }
}

export default defineNuxtPlugin(async (nuxtApp) => {
  const { firebase } = useRuntimeConfig().public
  if (!firebase) return
  const required = [firebase.apiKey, firebase.authDomain, firebase.projectId, firebase.appId]
  if (required.some((value) => typeof value !== 'string' || !value.trim())) return

  try {
    const [{ getApps, initializeApp }, { getAuth }] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
    ])
    const existing = getApps().find((candidate) => candidate.name === '[DEFAULT]')
    const app = existing ?? initializeApp(firebase)
    nuxtApp.provide('firebaseAuth', getAuth(app))
  } catch {
    console.warn('Firebase Auth başlatılamadı. Uygulama oturum açma desteği olmadan devam ediyor.')
  }
})
