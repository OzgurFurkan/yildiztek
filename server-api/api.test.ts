import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import manifest from '../data/product-images.json' with { type: 'json' }
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import express from 'express'
import { createAdminMiddleware, createAuthMiddleware } from '#api-auth'
import { createRequire } from 'node:module'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { adminOrderRouter } from './adminOrders.ts'
import { Timestamp } from 'firebase-admin/firestore'
import type { OrderDocument, StatusEvent } from '../types/order.ts'
import { stockRouter } from './stock.ts'
import { app } from '#api-app'
import brands from './data/brands.json' with { type: 'json' }
import campaigns from './data/campaigns.json' with { type: 'json' }
import banners from './data/banners.json' with { type: 'json' }
import variants from './data/variants.json' with { type: 'json' }
import categories from './data/categories.json' with { type: 'json' }
import products from './data/products.json' with { type: 'json' }

const server = app.listen(0, '127.0.0.1')
let base: string

before(async () => {
  if (!server.listening) await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  base = `http://127.0.0.1:${address.port}/api`
})

after(() => { server.close() })

test('sipariş rotası kimliksiz isteği reddeder ve yerel tarayıcı ön kontrolünü destekler', async () => {
  const denied = await fetch(base + '/orders', { method: 'POST' })
  assert.equal(denied.status, 401)
  const preflight = await fetch(base + '/orders', {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:3000',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization, content-type, idempotency-key',
    },
  })
  assert.equal(preflight.status, 204)
  assert.match(preflight.headers.get('access-control-allow-methods') ?? '', /POST/)
  assert.match(preflight.headers.get('access-control-allow-headers') ?? '', /idempotency-key/i)
})

test('korumalı endpoint eksik veya hatalı Authorization başlığını reddeder', async () => {
  for (const value of ['', 'Basic invalid', 'Bearer', 'Bearer malformed']) {
    const headers = new Headers()
    if (value) headers.set('Authorization', value)
    const response = await fetch(base + '/auth/me?uid=untrusted', { headers })
    assert.equal(response.status, 401)
    assert.equal(response.headers.get('www-authenticate'), 'Bearer')
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), {
      error: { code: 'UNAUTHORIZED', message: 'Geçerli bir oturum gerekiyor.' },
    })
  }
})

test('middleware yalnızca doğrulanmış UID kullanır ve SDK ayrıntılarını gizler', async (t) => {
  const fixture = express()
  const sample = Array.from({ length: 3 }, () => randomUUID()).join('.')
  let failure = ''
  const authenticate = createAuthMiddleware(async (value) => {
    if (value !== sample) throw new Error('Unexpected input')
    if (failure) throw { code: failure, message: sample }
    return 'verified-user'
  })
  fixture.get('/protected', authenticate, (_req, res) => {
    res.json({ uid: res.locals.uid })
  })
  const listener = fixture.listen(0, '127.0.0.1')
  t.after(() => { listener.close() })
  if (!listener.listening) await once(listener, 'listening')
  const address = listener.address()
  assert(address && typeof address !== 'string')
  const request = () => fetch(`http://127.0.0.1:${address.port}/protected?uid=untrusted`, {
    headers: { Authorization: `Bearer ${sample}`, 'X-User-Id': 'untrusted' },
  })
  const ok = await request()
  assert.equal(ok.status, 200)
  assert.deepEqual(await ok.json(), { uid: 'verified-user' })
  for (const code of [
    'auth/invalid-id-token', 'auth/argument-error', 'auth/id-token-expired',
    'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found', 'app/invalid-credential',
  ]) {
    failure = code
    const denied = await request()
    assert.equal(denied.status, code === 'app/invalid-credential' ? 503 : 401)
    const body = await denied.text()
    assert(!body.includes(sample) && !body.includes('verified-user') && !body.includes(code))
  }
})

async function check(path: string, expected: unknown): Promise<void> {
  const response = await fetch(base + path)
  assert.equal(response.status, 200, path)
  assert.deepEqual(await response.json(), expected, path)
}

test('JSON dosyaları kaynak katalogla eşleşir ve ID değerleri benzersizdir', () => {
  const load = createRequire(import.meta.url)
  assert.deepEqual(products, load('../data/products.ts').sampleProducts)
  assert.deepEqual(categories, load('../data/categories.ts').catalogCategories)
  assert.equal(products.length, 100)
  assert.equal(new Set(products.map((row) => row.id)).size, products.length)
  assert.equal(new Set(products.map((row) => row.name)).size, products.length)
  assert.equal(categories.length, 10)
  assert(brands.length >= 8)
  for (const category of categories) {
    assert.equal(products.filter((row) => row.categorySlug === category.slug).length, 10, category.slug)
  }
  const slugs = new Set(categories.map((row) => row.slug))
  assert.equal(slugs.size, 10)
  assert(slugs.has('monitors'))
  assert(products.every((row) => slugs.has(row.categorySlug)))
})

test('ürün ve kategori listeleri ile tüm detaylar', async () => {
  await check('/products', {
    data: products.slice(0, 24), pagination: { page: 1, limit: 24, total: 100, totalPages: 5 },
  })
  await check('/products?page=5', {
    data: products.slice(96), pagination: { page: 5, limit: 24, total: 100, totalPages: 5 },
  })
  await check('/products?limit=100', {
    data: products, pagination: { page: 1, limit: 100, total: 100, totalPages: 1 },
  })
  await check('/categories', { data: categories })
  for (const row of products) await check('/products/' + row.id, { data: row })
  for (const row of categories) await check('/categories/' + row.slug, { data: row })
})

test('Türkçe arama, kategori, marka ve fiyat filtreleri sayfalamadan önce uygulanır', async () => {
  await check('/products?q=TELEFON&category=phones&brand=sAMsUng&minPrice=17499&maxPrice=21999&sort=price-descending&page=2&limit=1', {
    data: products.filter((row) => row.id === 'samsung-galaxy-a36-5g'),
    pagination: { page: 2, limit: 1, total: 2, totalPages: 2 },
  })
  await check('/products?q=BİLGİSAYAR&sort=price-ascending', {
    data: products.filter((row) => row.categorySlug === 'laptops').sort((a, b) => a.price - b.price),
    pagination: { page: 1, limit: 24, total: 10, totalPages: 1 },
  })
  await check('/products?q=BENQ&sort=rating', {
    data: products.filter((row) => row.brand === 'BenQ').sort((a, b) => b.rating - a.rating),
    pagination: { page: 1, limit: 24, total: 4, totalPages: 1 },
  })
  await check('/products?q=zzzz', {
    data: [], pagination: { page: 1, limit: 24, total: 0, totalPages: 0 },
  })
})

test('hatalı sorgular ve eksik kaynaklar aynı hata yapısını kullanır', async () => {
  const invalid = ['page=0', 'limit=101', 'limit=2.5', 'q=', 'q=a&q=b', 'minPrice=-1',
    'maxPrice=abc', 'minPrice=20&maxPrice=10', 'sort=abc', 'unknown=1']
  const cases: [string, number, string][] = [
    ['/categories/missing/products', 404, 'CATEGORY_NOT_FOUND'],
    ['/brands/missing', 404, 'BRAND_NOT_FOUND'],
    ['/campaigns/missing', 404, 'CAMPAIGN_NOT_FOUND'],
    ['/products/missing/related', 404, 'PRODUCT_NOT_FOUND'],
    ['/categories/phones/products?category=laptops', 400, 'INVALID_QUERY'],
    ['/categories/phones/products?limit=0', 400, 'INVALID_QUERY'],
    ['/search/suggestions', 400, 'INVALID_QUERY'],
    ['/search/suggestions?q=%20', 400, 'INVALID_QUERY'],
    ['/search/suggestions?q=a&q=b', 400, 'INVALID_QUERY'],
    ['/search/suggestions?q=a&limit=101', 400, 'INVALID_QUERY'],
    ['/search/suggestions?q=a&sort=rating', 400, 'INVALID_QUERY'],
    ['/products/missing', 404, 'PRODUCT_NOT_FOUND'],
    ['/categories/missing', 404, 'CATEGORY_NOT_FOUND'],
    ['/missing', 404, 'NOT_FOUND'],
    ['/products/%FF', 400, 'INVALID_URI'],
  ]
  for (const query of invalid) cases.push(['/products?' + query, 400, 'INVALID_QUERY'])
  for (const [path, status, code] of cases) {
    const response = await fetch(base + path)
    assert.equal(response.status, status, path)
    const body: unknown = await response.json()
    assert(body && typeof body === 'object' && 'error' in body)
    const error = body.error
    assert(error && typeof error === 'object' && 'code' in error && 'message' in error)
    assert.equal(error.code, code)
    assert.equal(typeof error.message, 'string')
  }
})

test('CORS yerel Nuxt kaynaklarına izin verir', async () => {
  for (const origin of ['http://localhost:3000', 'http://127.0.0.1:3000']) {
    const response = await fetch(base + '/products', { method: 'OPTIONS', headers: { origin } })
    assert.equal(response.status, 204)
    assert.equal(response.headers.get('access-control-allow-origin'), origin)
    assert.match(response.headers.get('access-control-allow-methods') ?? '', /GET/)
  }
  const other = await fetch(base + '/products', { headers: { origin: 'https://example.org' } })
  assert.equal(other.headers.get('access-control-allow-origin'), null)
})

test('kategori ürünleri genel listeyle aynı filtreleri ve sayfalamayı kullanır', async () => {
  for (const { slug } of categories) {
    const data = products.filter((product) => product.categorySlug === slug)
    await check('/categories/' + slug + '/products', {
      data, pagination: { page: 1, limit: 24, total: data.length, totalPages: 1 },
    })
  }
  const params = 'q=telefon&brand=sAMsUng&minPrice=17499&maxPrice=21999&sort=price-descending&page=2&limit=1'
  const response = await fetch(base + '/products?category=phones&' + params)
  assert.equal(response.status, 200)
  await check('/categories/phones/products?' + params, await response.json())
})

test('marka listesi kataloğu kapsar ve her marka slug ile açılır', async () => {
  assert.deepEqual(new Set(brands.map((row) => row.name)), new Set(products.map((row) => row.brand)))
  assert.equal(new Set(brands.map((row) => row.slug)).size, brands.length)
  await check('/brands', { data: brands })
  for (const row of brands) {
    assert.match(row.slug, /^[a-z0-9-]+$/)
    const href = new URL(row.href, 'https://example.test')
    assert.equal(href.pathname, '/arama')
    assert.equal(href.searchParams.get('q'), row.name)
    assert.equal(href.searchParams.get('brand'), row.slug)
    await check('/brands/' + row.slug, { data: row })
  }
})

test('kampanya ve banner bağlantıları ürün içeren kategorilere gider', async () => {
  assert(campaigns.length > 0 && banners.length > 0)
  assert.equal(new Set(campaigns.map((row) => row.slug)).size, campaigns.length)
  assert.equal(new Set(banners.map((row) => row.id)).size, banners.length)
  await check('/campaigns', { data: campaigns })
  await check('/banners', { data: banners })
  for (const row of campaigns) await check('/campaigns/' + row.slug, { data: row })
  for (const { href } of [...campaigns, ...banners]) {
    const category = categories.find((row) => href === '/kategori/' + row.slug)
    assert(category, href)
    assert(products.some((row) => row.categorySlug === category.slug))
  }
})

test('öneriler Türkçe aramayı, limiti ve mevcut ürün yollarını destekler', async () => {
  const suggestions = (rows: typeof products) =>
    rows.map(({ id, name, brand }) => ({ id, name, brand, href: '/urun/' + id }))
  await check('/search/suggestions?q=Galaxy', {
    data: suggestions(products.filter((row) => row.name.includes('Galaxy')).slice(0, 5)),
  })
  await check('/search/suggestions?q=BİLGİSAYAR&limit=2', {
    data: suggestions(products.filter((row) => row.categorySlug === 'laptops').slice(0, 2)),
  })
  await check('/search/suggestions?q=zzzz', { data: [] })
})

test('ilgili ürünler aynı kategoridedir ve kaynak ürün hariç tutulur', async () => {
  for (const product of products) {
    await check('/products/' + product.id + '/related', {
      data: products.filter((row) => row.categorySlug === product.categorySlug && row.id !== product.id),
    })
  }
})

test('fiyat türleri, kaynaklar ve model kimlikleri tutarlıdır', () => {
  for (const row of products) {
    assert.match(row.id, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.equal(row.currency, 'TRY')
    assert(row.price > 0 && Number.isFinite(row.price))
    assert.equal(new URL(row.specSource).protocol, 'https:')
    assert.equal(row.ratingType, 'demo')
    if (row.priceType === 'verified') {
      assert(row.priceSource && row.priceCheckedAt)
      assert.equal(new URL(row.priceSource).protocol, 'https:')
      assert.equal(new Date(row.priceCheckedAt).toISOString().slice(0, 10), row.priceCheckedAt)
    } else {
      assert.equal(row.priceType, 'demo')
      assert.equal(row.badge, 'Demo fiyat')
      assert.equal(row.priceSource, null)
      assert.equal(row.priceCheckedAt, null)
    }
  }
})

test('monitörlerde marka, arama, fiyat ve sayfalama birlikte çalışır', async () => {
  await check('/categories/monitors/products?q=MONİTÖR&brand=dell&sort=price-ascending&limit=2', {
    data: products.filter((row) => ['dell-p2725h', 'dell-s2722qc'].includes(row.id)),
    pagination: { page: 1, limit: 2, total: 4, totalPages: 2 },
  })
})

test('admin erişimi doğrulanmış token ve güncel hesap yetkisini birlikte gerektirir', async (t) => {
  assert.equal((await fetch(base + '/admin/me?admin=true')).status, 401)
  assert.equal((await fetch(base + '/admin/other', { method: 'POST' })).status, 401)
  const fixture = express()
  let claim: unknown
  let active = false
  let unavailable = false
  let checks = 0
  const session = createAuthMiddleware(async () => ({ uid: 'owner', admin: claim === true }))
  const guard = createAdminMiddleware(async (uid) => {
    checks++
    assert.equal(uid, 'owner')
    if (unavailable) throw new Error('private')
    return active
  })
  fixture.use('/admin', session, guard)
  fixture.get('/admin/me', (_req, res) => res.json({ uid: res.locals.uid }))
  const listener = fixture.listen(0, '127.0.0.1')
  t.after(() => { listener.close() })
  if (!listener.listening) await once(listener, 'listening')
  const address = listener.address()
  assert(address && typeof address !== 'string')
  const request = () => fetch('http://127.0.0.1:' + address.port + '/admin/me?admin=true', {
    headers: { Authorization: 'Bearer test.local.fixture', 'X-Admin': 'true', 'X-User-Id': 'fake' },
  })
  for (claim of [undefined, false, 'true', 1]) assert.equal((await request()).status, 403)
  assert.equal(checks, 0)
  claim = true
  assert.equal((await request()).status, 403)
  active = true
  const allowed = await request()
  assert.equal(allowed.status, 200)
  assert.equal(allowed.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await allowed.json(), { uid: 'owner' })
  unavailable = true
  const failure = await request()
  assert.equal(failure.status, 503)
  assert(!(await failure.text()).includes('private'))
})

test('stok yalnızca yönetici tarafından geçerli tamsayı ve güncel değerle yazılır', async (t) => {
  const id = products[0]!.id
  assert.equal((await fetch(base + '/admin/stock')).status, 401)
  assert.equal((await fetch(base + '/admin/stock/' + id, { method: 'PATCH' })).status, 401)
  const fixture = express()
  let admin = false
  let current = 5
  fixture.use('/admin', createAuthMiddleware(async () => ({ uid: 'test', admin })),
    createAdminMiddleware(async () => true))
  fixture.use(stockRouter({
    async read() { return new Map([[id, current]]) },
    async change(_, expected, quantity) {
      if (current !== expected) return false
      current = quantity
      return true
    },
  }))
  const listener = fixture.listen(0, '127.0.0.1')
  t.after(() => { listener.close() })
  if (!listener.listening) await once(listener, 'listening')
  const address = listener.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  const patch = (quantity: unknown, key = id) => fetch(url + '/admin/stock/' + key, {
    method: 'PATCH', headers: { Authorization: 'Bearer test.local.fixture', 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity, expected: 5 }),
  })
  assert.equal((await patch(0)).status, 403)
  admin = true
  for (const quantity of [-1, 2.5, '3', true, null, {}, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal((await patch(quantity)).status, 400)
  }
  assert.equal((await patch(3, 'unknown')).status, 404)
  assert.equal(current, 5)
  for (current of [1, 3, 4, 10, 11, 9876]) {
    const result = await (await fetch(url + '/stock?ids=' + id)).json()
    assert.deepEqual(result, current <= 10
      ? { data: { [id]: true }, lowStock: { [id]: current } }
      : { data: { [id]: true } })
  }
  current = 5
  assert.equal((await patch(0)).status, 200)
  assert.equal((await patch(7)).status, 409)
  assert.equal(current, 0)
  assert.deepEqual(await (await fetch(url + '/stock?ids=' + id)).json(), { data: { [id]: false } })
})

test('yönetici sipariş geçişleri, işlem kaydı ve eşzamanlı iptal', async (t) => {
  for (const [path, method] of [['', 'GET'], ['/owner/key','GET'], ['/owner/key','PATCH']] as const)
    assert.equal((await fetch(base + '/admin/orders' + path, { method })).status, 401)

  const fixture = express()
  let admin = false
  fixture.use(createAuthMiddleware(async () => ({ uid: 'manager', admin })), createAdminMiddleware(async () => true))
  type Order = OrderDocument<Timestamp>
  const original: Order = {
    status: 'confirmed', paymentMode: 'simulation', stockDeducted: true,
    createdAt: Timestamp.now(), currency: 'TRY', totalAmountKurus: 200,
    items: [{ productId: 'sample', productName: 'Ürün', quantity: 2 as Order['items'][0]['quantity'], unitPriceKurus: 100 }],
  }
  let order = original
  let stock = 3
  const history: StatusEvent<Timestamp>[] = []
  fixture.use(adminOrderRouter({
    async list() { return [] },
    async detail() { return undefined },
    async change(uid, id, plan) {
      if (uid !== 'owner' || id !== 'key') return false
      const { event, returns } = plan(order)
      stock += returns.get('sample') ?? 0
      history.push(event)
      order = { ...order, status: event.to, ...(returns.size ? { stockReturned: true } : {}) }
      return true
    },
  }))
  const listener = fixture.listen(0, '127.0.0.1')
  t.after(() => { listener.close() })
  if (!listener.listening) await once(listener, 'listening')
  const address = listener.address()
  assert(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  const headers = { Authorization: 'Bearer local.test.fixture', 'Content-Type': 'application/json' }
  const patch = (expected: string, status: string, extra = {}) =>
    fetch(url + '/owner/key', { method: 'PATCH', headers, body: JSON.stringify({ expected, status, ...extra }) })
  assert.equal((await fetch(url, { headers })).status, 403)
  assert.equal((await fetch(url + '/owner/key', { headers })).status, 403)
  assert.equal((await patch('confirmed','preparing')).status, 403)
  admin = true
  assert.equal((await patch('confirmed','unknown')).status, 400)
  assert.equal((await patch('confirmed','preparing',{adminUid:'fake'})).status, 400)
  assert.equal((await patch('confirmed','shipped')).status, 409)
  assert.equal((await patch('confirmed','preparing')).status, 200)
  assert.equal((await patch('confirmed','cancelled')).status, 409)
  assert.equal((await patch('preparing','confirmed')).status, 409)
  assert.equal((await patch('preparing','shipped')).status, 200)
  assert.equal((await patch('shipped','cancelled')).status, 409)
  assert.equal((await patch('shipped','delivered')).status, 200)
  assert.equal((await patch('delivered','cancelled')).status, 409)
  assert.equal(history.length, 3)
  assert.equal(history[0]?.adminUid, 'manager')
  assert.equal(history[0]?.from, 'confirmed')
  assert.equal(history[0]?.to, 'preparing')
  assert(history[0]?.at instanceof Timestamp)
  order = { ...original, status: 'preparing' }
  const results = await Promise.all([patch('preparing','cancelled'),patch('preparing','cancelled')])
  assert.deepEqual(results.map(r => r.status).sort(), [200,409])
  assert.equal(stock, 5)
  assert.equal(order.stockReturned,true)
  assert.equal(history.length, 4)
  assert.equal((await patch('cancelled','preparing')).status, 409)
  order = { ...original, stockDeducted: undefined }
  assert.equal((await patch('confirmed','cancelled')).status, 200)
  assert.equal(stock, 5)
  order = { ...original, stockReturned: true }
  assert.equal((await patch('confirmed','cancelled')).status, 200)
  assert.equal(stock, 5)
})

test('Apple marka sonuçları seçilen kategoriyle sınırlanır, genel aramada AirPods korunur', async () => {
  for (const category of ['phones', 'smartwatch', 'headphones', '']) {
    const query = new URLSearchParams({ q: 'Apple', limit: '100' })
    if (category) {
      query.set('brand', 'Apple')
      query.set('category', category)
    }
    const response = await fetch(base + '/products?' + query)
    assert.equal(response.status, 200)
    const { data }: { data: { id: string; name: string }[] } = await response.json()
    const expected = products.filter(p => p.brand === 'Apple' && (!category || p.categorySlug === category))
    assert.ok(expected.length)
    assert.deepEqual(data.map(p => p.id).sort(), expected.map(p => p.id).sort())
    assert.equal(data.some(p => p.name.includes('AirPods')), !category || category === 'headphones')
  }
})

test('galeri yolları, WebP dosyaları, lisanslar ve eksik kayıtlar katalogla eşleşir', () => {
  type ImageManifestRecord = (typeof manifest.products)[number] & { missing?: string }
  const records: readonly ImageManifestRecord[] = manifest.products
  const hashes = new Set<string>()
  assert.equal(records.length, products.length)
  for (const product of products) {
    const record = records.find(row => row.id === product.id)
    assert(record)
    assert.equal(record.name, product.name)
    assert.equal(record.images.length, product.images.length)
    assert.equal(Boolean(record.missing), !product.images.length)
    for (const [index, photo] of product.images.entries()) {
      const credit: (typeof record.images)[number] | undefined = record.images[index]
      assert(credit && credit.author && credit.license)
      if (credit.source === 'Kullanıcı tarafından sağlandı') {
        assert(credit.original.startsWith('eksik-urun-gorselleri/'))
        assert.equal(credit.license, 'Doğrulanmadı')
        assert.equal(credit.licenseUrl, '')
      } else {
        assert(credit.source.startsWith('https://'))
      }
      assert.equal(credit.src, photo.src)
      assert.equal(photo.width, 960)
      assert.equal(photo.height, 960)
      assert(photo.alt.includes(product.name))
      const base = '/images/products/' + product.id + '/' + (index + 1) + '-catalog'
      assert.equal(photo.src, base + '.webp')
      assert.equal(photo.thumbnail, base + '-sm.webp')
      for (const path of [photo.src, photo.thumbnail]) {
        const bytes = readFileSync(new URL('../public' + path, import.meta.url))
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
        const hash = createHash('sha256').update(bytes).digest('hex')
        assert(!hashes.has(hash), path)
        hashes.add(hash)
      }
    }
  }
})

test('varyantlar katalogdaki kardeş ürünleri güncel fiyatla döndürür', async () => {
  const seen = new Set<string>()
  for (const group of variants) {
    const rows = group.options.map((option) => products.find((row) => row.id === option.id))
    assert(rows.length > 1 && rows.every(Boolean))
    assert.equal(new Set(rows.map((row) => row!.categorySlug + row!.brand)).size, 1)
    for (const option of group.options) {
      assert(!seen.has(option.id))
      seen.add(option.id)
    }
    await check('/products/' + group.options[0]!.id + '/variants', {
      data: {
        label: group.label,
        options: group.options.map((option, i) => ({ ...option, price: rows[i]!.price })),
      },
    })
  }
  const single = products.find((row) => !seen.has(row.id))!
  await check('/products/' + single.id + '/variants', { data: null })
  assert.equal((await fetch(base + '/products/missing/variants')).status, 404)
})
