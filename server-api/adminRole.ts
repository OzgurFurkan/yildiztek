import { createInterface } from 'node:readline/promises'
import { getAuth } from 'firebase-admin/auth'
import { getAdminApp } from '#api-admin'

async function main() {
  const [action, uid, ...extra] = process.argv.slice(2)
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim()
  if (
    !process.stdin.isTTY ||
    !project ||
    !uid ||
    uid.length > 128 ||
    extra.length ||
    (action !== 'grant' && action !== 'revoke') ||
    !/^[a-zA-Z0-9_-]+$/.test(uid)
  ) {
    throw new Error()
  }

  const auth = getAuth(getAdminApp())
  const account = await auth.getUser(uid)
  if (action === 'grant' && account.disabled) throw new Error()
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  try {
    console.log('Proje:', project, 'UID:', uid, 'Hesap:', account.email ?? 'E-posta yok')
    const confirmation = action + ' ' + project + ' ' + uid
    const answer = await prompt.question('Onay için aynen yazın: ' + confirmation + '\n> ')
    if (answer !== confirmation) {
      console.log('İşlem iptal edildi.')
      return
    }
    const current = await auth.getUser(uid)
    if (current.email !== account.email || (action === 'grant' && current.disabled))
      throw new Error()
    const claims = { ...current.customClaims }
    if (action === 'grant') claims.admin = true
    else delete claims.admin
    await auth.setCustomUserClaims(uid, claims)
    console.log('Yetki güncellendi. Kullanıcı yeniden oturum açmalı.')
  } finally {
    prompt.close()
  }
}

main().catch((error: unknown) => {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    console.error('Hata kodu:', error.code)
  }

  console.error(
    'İşlem tamamlanamadı. Proje, UID, ADC izinleri ve grant/revoke komutunu kontrol edin.',
  )
  process.exitCode = 1
})
