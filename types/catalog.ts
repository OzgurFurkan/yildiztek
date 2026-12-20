export type CategorySlug =
  | 'robot-vacuum'
  | 'game-console'
  | 'smartwatch'
  | 'television'
  | 'coffee-machine'
  | 'stick-vacuum'

export type CategoryIcon = 'pi-sparkles' | 'pi-play' | 'pi-stopwatch' | 'pi-video' | 'pi-bolt'

export type CategoryCardTheme =
  | 'campaign-robot'
  | 'campaign-gaming'
  | 'campaign-watch'
  | 'campaign-tv'
  | 'campaign-coffee'
  | 'campaign-stick-vacuum'

export type ProductColorway = 'warm' | 'cool'

export interface Product {
  id: string
  categorySlug: CategorySlug
  brand: string
  name: string
  summary: string
  price: number
  oldPrice: number | null
  rating: number
  reviewCount: number
  badge: string
  image: string
  colorway: ProductColorway
}

export interface Category {
  slug: CategorySlug
  name: string
  description: string
  icon: CategoryIcon
  campaignCard: {
    description: string
    image: string
    imageAlt: string
    detail: string
    theme: CategoryCardTheme
  }
}