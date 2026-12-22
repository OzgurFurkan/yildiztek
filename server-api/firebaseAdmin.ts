import { applicationDefault, initializeApp, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

let adminApp: App | undefined

export async function verifyFirebaseUid(idToken: string): Promise<string> {
  // Keep public catalog routes independent of ADC. Never accept unsigned emulator tokens.
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Auth emulator unsupported')
  if (!adminApp) {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT?.trim()
    if (!projectId) throw new Error('Missing server project ID')
    adminApp = initializeApp({ projectId, credential: applicationDefault() }, 'yildiztek-api')
  }

  const decoded = await getAuth(adminApp).verifyIdToken(idToken, true)
  return decoded.uid
}
