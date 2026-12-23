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

export async function verifyFirebaseIdentity(idToken: string) {
  const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken, true)
  return { uid: decoded.uid, admin: decoded.admin === true }
}

export async function hasCurrentAdminClaim(uid: string): Promise<boolean> {
  const account = await getAuth(getAdminApp()).getUser(uid)
  return !account.disabled && account.customClaims?.admin === true
}
