import type { Firestore, WithFieldValue } from 'firebase/firestore'
import type { UserProfile } from '~/types/userProfile'

export function displayNameError(value: string): string {
  const name = value.trim()
  if (!name) return 'Adınızı ve soyadınızı girin.'
  if (Array.from(name).length > 80) return 'Ad soyad en fazla 80 karakter olabilir.'
  return ''
}

export async function readProfileName(db: Firestore, uid: string): Promise<string | null> {
  const { doc, getDoc } = await import('firebase/firestore')
  const snapshot = await getDoc(doc(db, 'users', uid))
  if (!snapshot.exists()) return null
  const name: unknown = snapshot.get('displayName')
  if (typeof name !== 'string') throw new Error('Invalid profile')
  return name
}

export async function updateProfileName(db: Firestore, uid: string, value: string): Promise<void> {
  if (displayNameError(value)) throw new Error('Invalid display name')
  const { doc, serverTimestamp, updateDoc } = await import('firebase/firestore')
  await updateDoc(doc(db, 'users', uid), {
    displayName: value.trim(),
    updatedAt: serverTimestamp(),
  } satisfies WithFieldValue<Pick<UserProfile, 'displayName' | 'updatedAt'>>)
}

export async function ensureUserProfile(db: Firestore, uid: string, displayName: string) {
  const { doc, runTransaction, serverTimestamp } = await import('firebase/firestore')
  const profile = doc(db, 'users', uid)
  await runTransaction(db, async (transaction) => {
    // Firestore retries this read if another client creates the document first.
    if ((await transaction.get(profile)).exists()) return
    const data = {
      displayName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } satisfies WithFieldValue<UserProfile>
    transaction.set(profile, data)
  })
}
