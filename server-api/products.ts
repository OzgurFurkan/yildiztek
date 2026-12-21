import products from './data/products.json' with { type: 'json' }

export type Product = (typeof products)[number]

interface ProductPage {
  data: Product[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

export class QueryError extends Error {}

const allowed = new Set(['q', 'category', 'brand', 'minPrice', 'maxPrice', 'sort', 'page', 'limit'])

function normalize(value: string): string {
  return value.normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i')
}

function positiveInteger(value: string, key: string): number {
  const number = Number(value)
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(number)) {
    throw new QueryError(`${key} pozitif tam sayı olmalı.`)
  }
  return number
}

function price(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback
  if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) > Number.MAX_SAFE_INTEGER) {
    throw new QueryError('Fiyat negatif olamaz ve en fazla iki ondalık basamak içerebilir.')
  }
  return Number(value)
}

export function listProducts(query: Record<string, unknown>): ProductPage {
  const params = new Map<string, string>()
  for (const [key, value] of Object.entries(query)) {
    if (!allowed.has(key) || typeof value !== 'string' || !value.trim()) {
      throw new QueryError('Bilinmeyen, boş veya tekrarlanan sorgu parametresi.')
    }
    params.set(key, value.trim())
  }

  const page = positiveInteger(params.get('page') ?? '1', 'page')
  const limit = positiveInteger(params.get('limit') ?? '24', 'limit')
  if (limit > 100) throw new QueryError('limit en fazla 100 olabilir.')

  const min = price(params.get('minPrice'), 0)
  const max = price(params.get('maxPrice'), Infinity)
  if (min > max) throw new QueryError('minPrice, maxPrice değerinden büyük olamaz.')

  const term = normalize(params.get('q') ?? '')
  const brand = normalize(params.get('brand') ?? '')
  const category = params.get('category')
  const matches = products.filter((product) =>
    (!category || product.categorySlug === category) &&
    (!brand || normalize(product.brand) === brand) &&
    product.price >= min && product.price <= max &&
    (!term || normalize(product.name).includes(term) || normalize(product.brand).includes(term)),
  )

  switch (params.get('sort') ?? 'featured') {
    case 'featured': break
    case 'price-ascending': matches.sort((a, b) => a.price - b.price); break
    case 'price-descending': matches.sort((a, b) => b.price - a.price); break
    case 'rating': matches.sort((a, b) => b.rating - a.rating); break
    default: throw new QueryError('Geçersiz sıralama seçeneği.')
  }

  const total = matches.length
  const offset = (page - 1) * limit
  return {
    data: matches.slice(offset, offset + limit),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}
