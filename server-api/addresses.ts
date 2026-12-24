import express, { type RequestHandler, type ErrorRequestHandler } from 'express'
import { getFirestore } from 'firebase-admin/firestore'
import { getAdminApp } from '#api-admin'
import type { AuthLocals } from '#api-auth'
import { parseAddress, type Address, type AddressDocument } from '../types/address.ts'

export interface AddressBook {
  list(): Promise<Address[]>
  create(data: AddressDocument): Promise<string>
  change(
    id: string,
    update: (current: AddressDocument) => AddressDocument | null,
  ): Promise<AddressDocument | null | undefined>
}

function firestoreBook(uid: string): AddressBook {
  const db = getFirestore(getAdminApp())
  const collection = db.collection('users').doc(uid).collection('addresses')
  function read(data: unknown) {
    const address = parseAddress(data)
    if (!address) throw new Error('Invalid address document')
    return address
  }
  return {
    async list() {
      return (await collection.get()).docs.map((doc) => ({
        addressId: doc.id,
        ...read(doc.data()),
      }))
    },
    async create(data) {
      return (await collection.add(data)).id
    },
    change(id, update) {
      const ref = collection.doc(id)
      return db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref)
        if (!snapshot.exists) return undefined
        const next = update(read(snapshot.data()))
        if (next) tx.set(ref, next)
        else tx.delete(ref)
        return next
      })
    },
  }
}

class InvalidAddress extends Error {}

export function addressRouter(auth: RequestHandler, book = firestoreBook) {
  const router = express.Router()
  router.use(auth, express.json({ limit: '12kb' }))
  function owner({ uid }: AuthLocals) {
    if (!uid || uid.includes('/')) throw new InvalidAddress()
    return book(uid)
  }
  router.get('/', async (_req, res) => {
    res.json({ data: await owner(res.locals as AuthLocals).list() })
  })
  router.post('/', async (req, res) => {
    const data = parseAddress(req.body)
    if (!data) throw new InvalidAddress()
    const addressId = await owner(res.locals as AuthLocals).create(data)
    res.status(201).json({ data: { addressId, ...data } })
  })

  const change: RequestHandler<
    { addressId: string },
    unknown,
    unknown,
    unknown,
    AuthLocals
  > = async (req, res) => {
    const id = req.params.addressId
    if (!/^[a-zA-Z0-9]{20}$/.test(id)) throw new InvalidAddress()
    const result = await owner(res.locals).change(id, (current) => {
      if (req.method === 'DELETE') return null
      const data = parseAddress(req.body, current)
      if (!data) throw new InvalidAddress()
      return data
    })
    if (result === undefined) {
      res.status(404).json({ error: { code: 'ADDRESS_NOT_FOUND', message: 'Adres bulunamadı.' } })
    } else if (result === null) {
      res.status(204).end()
    } else res.json({ data: { addressId: id, ...result } })
  }
  router.patch('/:addressId', change)
  router.delete('/:addressId', change)
  const handleError: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    void _next // Express recognizes an error handler by its four parameters.
    if (
      error instanceof InvalidAddress ||
      error instanceof SyntaxError ||
      error instanceof URIError ||
      (error instanceof Error && 'status' in error && error.status === 413)
    ) {
      res
        .status(400)
        .json({ error: { code: 'INVALID_ADDRESS', message: 'Adres bilgilerini kontrol edin.' } })
    } else
      res
        .status(503)
        .json({ error: { code: 'ADDRESS_UNAVAILABLE', message: 'Adres işlemi tamamlanamadı.' } })
  }
  router.use(handleError)
  return router
}
