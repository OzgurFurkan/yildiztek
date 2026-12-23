import { getFirestore } from 'firebase-admin/firestore'
import { getAdminApp } from '#api-admin'
import products from './data/products.json' with { type: 'json' }
import { stockCollection, isQuantity } from './stock.ts'

async function seed() {
  const [project, amount, ...extra] = process.argv.slice(2)
  const quantity = Number(amount)
  if (
    !project ||
    project !== process.env.GOOGLE_CLOUD_PROJECT?.trim() ||
    extra.length ||
    !amount ||
    !/^\d+$/.test(amount) ||
    !isQuantity(quantity)
  )
    throw new Error()
  const db = getFirestore(getAdminApp())
  const refs = products.map((p) => db.collection(stockCollection).doc(p.id))
  const count = await db.runTransaction(async (tx) => {
    const missing = (await tx.getAll(...refs)).filter((doc) => !doc.exists)
    for (const doc of missing) tx.create(doc.ref, { quantity })
    return missing.length
  })
  console.log('Oluşturulan stok kaydı:', count, 'Korunan:', refs.length - count)
}

seed().catch(() => {
  console.error('Stok başlatılamadı. Proje eşleşmesini, miktarı ve ADC yetkilerini kontrol edin.')
  process.exitCode = 1
})
