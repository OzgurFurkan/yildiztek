export type CategorySlug =
  | 'robot-vacuum'
  | 'game-console'
  | 'smartwatch'
  | 'television'
  | 'coffee-machine'
  | 'stick-vacuum'
  | 'phones'
  | 'laptops'
  | 'headphones'
  | 'monitors'

export type CategoryIcon = 'pi-sparkles' | 'pi-play' | 'pi-stopwatch' | 'pi-video' | 'pi-bolt'
  | 'pi-mobile' | 'pi-desktop' | 'pi-headphones'

export type CategoryCardTheme =
  | 'campaign-robot'
  | 'campaign-gaming'
  | 'campaign-watch'
  | 'campaign-tv'
  | 'campaign-coffee'
  | 'campaign-stick-vacuum'

export type ProductColorway = 'warm' | 'cool'

export type ProductPriceFilter = 'all' | 'under-10000' | '10000-25000' | 'over-25000'

export type ProductSortOrder = 'featured' | 'price-ascending' | 'price-descending' | 'rating'

export interface ProductFilterState {
  brand: string
  price: ProductPriceFilter
  sort: ProductSortOrder
}

export interface ProductImage {
  src: string
  thumbnail: string
  width: number
  height: number
  alt: string
}

export interface Product {
  images: ProductImage[]
  id: string
  categorySlug: CategorySlug
  brand: string
  name: string
  summary: string
  price: number
  oldPrice: number | null
  currency: 'TRY'
  priceType: 'verified' | 'demo'
  priceSource: string | null
  priceCheckedAt: string | null
  specSource: string
  ratingType: 'demo'
  rating: number
  reviewCount: number
  badge: string
  colorway: ProductColorway
}

/** Sibling catalog products that differ only in size or edition. Each keeps its own id. */
export interface ProductVariants {
  label: string
  options: { id: Product['id']; label: string; price: number }[]
}

export interface Category {
  slug: CategorySlug
  name: string
  description: string
  icon: CategoryIcon
  campaignCard: {
    description: string
    detail: string
    theme: CategoryCardTheme
  }
}

export interface CatalogCategory extends Omit<Category, 'campaignCard'> {
  campaignCard?: Category['campaignCard']
}

interface Promotion {
  title: string
  action: string
  href: string
}

export interface Campaign extends Promotion {
  slug: string
}

export interface Banner extends Promotion {
  id: string
}

export interface Brand {
  slug: string
  name: string
  href: string
}

export interface MenuCatalog {
  pending: boolean
  failed: boolean
  products: Product[]
  brands: Brand[]
}
