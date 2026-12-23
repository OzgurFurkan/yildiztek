import { sampleProducts } from './products'
import type { CategorySlug, ProductImage } from '~/types/catalog'

const representativeIds: Record<CategorySlug, string> = {
  'robot-vacuum': 'xiaomi-robot-vacuum-x20',
  'stick-vacuum': 'xiaomi-vacuum-cleaner-g20-max',
  'coffee-machine': 'nespresso-creatista-pro',
  'game-console': 'nintendo-switch',
  headphones: 'sony-wh-1000xm5',
  monitors: 'dell-p2725h',
  phones: 'apple-iphone-17-pro',
  laptops: 'apple-macbook-pro-14-m4',
  smartwatch: 'apple-watch-ultra-3',
  television: 'samsung-q60d-qe55q60dauxtk',
}

export function categoryPhoto(slug: string): ProductImage | undefined {
  return sampleProducts.find(product =>
    product.categorySlug === slug && representativeIds[product.categorySlug] === product.id,
  )?.images[0]
}
