import { applicationDefault, initializeApp, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

let adminApp: App | undefined

export function getAdminApp(): App {
  // Keep public catalog routes independent of ADC. Never accept unsigned emulator tokens.
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Auth emulator unsupported')
  if (!adminApp) {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT?.trim()
    // When no explicit project is configured, let Admin resolve it from ADC.
    adminApp = initializeApp(
      { ...(projectId ? { projectId } : {}), credential: applicationDefault() },
      'yildiztek-api',
    )
  }

  return adminApp
}

export async function verifyFirebaseUid(idToken: string): Promise<string> {
  const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken, true)
  return decoded.uid
}
