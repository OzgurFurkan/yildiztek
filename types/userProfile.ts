import type { Timestamp } from 'firebase/firestore'

/** Stored at users/{uid}. The Firebase Auth UID is the document ID only. */
export interface UserProfile {
  displayName: string
  readonly createdAt: Timestamp
  updatedAt: Timestamp
}
