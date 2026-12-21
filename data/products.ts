import products from '../server-api/data/products.json' with { type: 'json' }
import categories from '../server-api/data/categories.json' with { type: 'json' }
import type { CategorySlug, Product } from '../types/catalog'

function isCategorySlug(value: string): value is CategorySlug {
  return categories.some((category) => category.slug === value)
}

export const sampleProducts: Product[] = products.map((row) => {
  const { categorySlug, colorway, currency, priceType, ratingType } = row
  if (
    !isCategorySlug(categorySlug) ||
    (colorway !== 'warm' && colorway !== 'cool') ||
    currency !== 'TRY' ||
    (priceType !== 'verified' && priceType !== 'demo') ||
    ratingType !== 'demo'
  ) {
    throw new Error(`Geçersiz katalog kaydı: ${row.id}`)
  }

  return { ...row, categorySlug, colorway, currency, priceType, ratingType }
})
