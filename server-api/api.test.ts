import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { app } from '#api-app'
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

async function check(path: string, expected: unknown): Promise<void> {
  const response = await fetch(base + path)
  assert.equal(response.status, 200, path)
  assert.deepEqual(await response.json(), expected, path)
}

test('JSON dosyaları kaynak katalogla eşleşir ve ID değerleri benzersizdir', () => {
  const load = createRequire(import.meta.url)
  assert.deepEqual(products, load('../data/products.ts').sampleProducts)
  assert.deepEqual(categories, load('../data/categories.ts').catalogCategories)
  assert.equal(new Set(products.map((row) => row.id)).size, 24)
  const slugs = new Set(categories.map((row) => row.slug))
  assert.equal(slugs.size, 9)
  assert(products.every((row) => slugs.has(row.categorySlug)))
})

test('ürün ve kategori listeleri ile tüm detaylar', async () => {
  await check('/products', {
    data: products, pagination: { page: 1, limit: 24, total: 24, totalPages: 1 },
  })
  await check('/categories', { data: categories })
  for (const row of products) await check('/products/' + row.id, { data: row })
  for (const row of categories) await check('/categories/' + row.slug, { data: row })
})

test('Türkçe arama, kategori, marka ve fiyat filtreleri sayfalamadan önce uygulanır', async () => {
  await check('/products?q=TELEFON&category=phones&brand=pULSe&minPrice=8990&maxPrice=14990&sort=price-descending&page=2&limit=1', {
    data: products.filter((row) => row.id === 'phones-pulse-m1'),
    pagination: { page: 2, limit: 1, total: 2, totalPages: 2 },
  })
  await check('/products?q=BİLGİSAYAR&sort=price-ascending', {
    data: products.filter((row) => row.categorySlug === 'laptops').sort((a, b) => a.price - b.price),
    pagination: { page: 1, limit: 24, total: 4, totalPages: 1 },
  })
  await check('/products?q=ORBIT&sort=rating', {
    data: products.filter((row) => row.brand === 'Orbit').sort((a, b) => b.rating - a.rating),
    pagination: { page: 1, limit: 24, total: 5, totalPages: 1 },
  })
  await check('/products?q=zzzz', {
    data: [], pagination: { page: 1, limit: 24, total: 0, totalPages: 0 },
  })
})

test('hatalı sorgular ve eksik kaynaklar aynı hata yapısını kullanır', async () => {
  const invalid = ['page=0', 'limit=101', 'limit=2.5', 'q=', 'q=a&q=b', 'minPrice=-1',
    'maxPrice=abc', 'minPrice=20&maxPrice=10', 'sort=abc', 'unknown=1']
  const cases: [string, number, string][] = [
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
