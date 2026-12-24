import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test, type TestContext } from 'node:test'
import express from 'express'
import { addressRouter } from '#api-addresses'
import { createAuthMiddleware } from '#api-auth'
import type { AddressDocument } from '../types/address.ts'

const sample = {
  title: ' Ev ',
  fullName: 'Kurgu Örnek',
  city: 'Hayalkent',
  district: 'Deneme',
  neighborhood: 'Masal',
  streetAddress: 'Örnek Sokak 0',
  phone: '0000000000',
  postalCode: '00000',
}
const id = 'a'.repeat(20)
async function fixture(t: TestContext) {
  const records = new Map<string, AddressDocument>()
  const app = express()
  const auth = createAuthMiddleware(async (value) => value.split('.')[0]!)
  app.use(
    '/api/me/addresses',
    addressRouter(auth, (uid) => ({
      async list() {
        if (uid === 'failure') throw new Error('private')
        const data = records.get(uid)
        return data ? [{ ...data, addressId: id }] : []
      },
      async create(data) {
        records.set(uid, data)
        return id
      },
      async change(key, update) {
        const current = records.get(uid)
        if (!current || key !== id) return undefined
        const next = update(current)
        if (next) records.set(uid, next)
        else records.delete(uid)
        return next
      },
    })),
  )
  const server = app.listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
  })
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  return (
    method: string,
    body?: unknown,
    user = 'first',
    path = ['PATCH', 'DELETE'].includes(method) ? '/' + id : '',
  ) =>
    fetch('http://127.0.0.1:' + address.port + '/api/me/addresses' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(user ? { Authorization: 'Bearer ' + user + '.test.only' } : {}),
      },
      body: JSON.stringify(body),
    })
}

test('adres ekleme, kısmi güncelleme, posta kodunu kaldırma ve silme', async (t) => {
  const send = await fixture(t)
  assert.equal((await send('POST', sample)).status, 201)
  const updated = await send('PATCH', { city: 'Yenişehir', postalCode: '' })
  assert.equal(updated.status, 200)
  const { postalCode: _postalCode, ...base } = sample
  void _postalCode // Omitted from the expected object.
  assert.deepEqual(await updated.json(), {
    data: { ...base, title: 'Ev', city: 'Yenişehir', addressId: id },
  })
  assert.equal((await send('DELETE')).status, 204)
  assert.deepEqual(await (await send('GET')).json(), { data: [] })
  assert.equal((await send('DELETE')).status, 404)
})
test('adresler yalnızca doğrulanmış hesaba aittir', async (t) => {
  const send = await fixture(t)
  for (const method of ['GET', 'POST', 'PATCH', 'DELETE'])
    assert.equal((await send(method, undefined, '')).status, 401)
  await send('POST', sample)
  assert.deepEqual(await (await send('GET', undefined, 'second')).json(), { data: [] })
  assert.equal((await send('PATCH', { title: 'Yeni' }, 'second')).status, 404)
  assert.equal((await send('DELETE', undefined, 'second')).status, 404)
  assert.equal((await send('GET')).headers.get('cache-control'), 'no-store')
  assert.equal((await send('DELETE', undefined, 'first', '/bad%2Fid')).status, 400)
})
test('geçersiz girişler reddedilir ve iç hata ayrıntısı dönmez', async (t) => {
  const send = await fixture(t)
  for (const body of [
    {},
    [],
    { ...sample, uid: 'second' },
    { ...sample, city: ' ' },
    { ...sample, phone: 123 },
    { ...sample, postalCode: '123' },
    { ...sample, title: 'x'.repeat(41) },
  ]) {
    assert.equal((await send('POST', body)).status, 400)
  }
  await send('POST', sample)
  for (const body of [{}, { phone: 'bad' }, { fullName: null }, { addressId: id }])
    assert.equal((await send('PATCH', body)).status, 400)
  const response = await send('GET', undefined, 'failure')
  assert.equal(response.status, 503)
  assert.ok(!(await response.text()).includes('private'))
})
