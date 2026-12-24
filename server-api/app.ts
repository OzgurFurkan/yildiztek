import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import { requireAdmin, requireAuth, type AuthLocals } from '#api-auth'
import { stockRouter } from './stock.ts'
import { adminOrderRouter } from './adminOrders.ts'
import { orderRouter } from '#api-orders'
import { addressRouter } from '#api-addresses'
import categories from './data/categories.json' with { type: 'json' }
import products from './data/products.json' with { type: 'json' }
import brands from './data/brands.json' with { type: 'json' }
import campaigns from './data/campaigns.json' with { type: 'json' }
import banners from './data/banners.json' with { type: 'json' }
import variants from './data/variants.json' with { type: 'json' }
import type { ProductVariants } from '../types/catalog.ts'
import { listProducts, QueryError, type Product } from '#api-products'

type Brand = (typeof brands)[number]
type Campaign = (typeof campaigns)[number]
type Banner = (typeof banners)[number]
type Suggestion = Pick<Product, 'id' | 'name' | 'brand'> & { href: string }
type ProductPage = ReturnType<typeof listProducts>
type Category = (typeof categories)[number]
type ApiError = { error: { code: string; message: string } }

function fail(res: Response<ApiError>, status: number, code: string, message: string): void {
  res.status(status).json({ error: { code, message } })
}

export const app = express()
app.disable('x-powered-by')
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE'],
}))

app.use('/api/admin', requireAuth, requireAdmin)
app.get('/api/admin/me', (_req, res: Response<unknown, AuthLocals>) => {
  res.json({ data: { uid: res.locals.uid, admin: true } })
})

app.use('/api/admin/orders', adminOrderRouter())
app.use('/api', stockRouter())
app.use('/api/orders', orderRouter(requireAuth))
app.use('/api/me/addresses', addressRouter(requireAuth))

app.get('/api/auth/me', requireAuth, (_req, res: Response<{ data: AuthLocals }, AuthLocals>) => {
  res.json({ data: { uid: res.locals.uid } })
})

app.get('/api/products', (req, res: Response<ProductPage>) => {
  res.json(listProducts(req.query))
})

app.get('/api/products/:id', (req, res: Response<{ data: Product } | ApiError>) => {
  const product = products.find((item) => item.id === req.params.id)
  if (!product) return fail(res, 404, 'PRODUCT_NOT_FOUND', 'Ürün bulunamadı.')
  res.json({ data: product })
})

app.get('/api/categories', (_req, res: Response<{ data: Category[] }>) => {
  res.json({ data: categories })
})

app.get('/api/categories/:slug', (req, res: Response<{ data: Category } | ApiError>) => {
  const category = categories.find((item) => item.slug === req.params.slug)
  if (!category) return fail(res, 404, 'CATEGORY_NOT_FOUND', 'Kategori bulunamadı.')
  res.json({ data: category })
})

app.get('/api/categories/:slug/products', (req, res: Response<ProductPage | ApiError>) => {
  const { slug } = req.params
  if (!categories.some((category) => category.slug === slug)) {
    return fail(res, 404, 'CATEGORY_NOT_FOUND', 'Kategori bulunamadı.')
  }
  if ('category' in req.query && req.query.category !== slug) {
    throw new QueryError('Kategori filtresi adresle eşleşmeli.')
  }
  res.json(listProducts({ ...req.query, category: slug }))
})

app.get('/api/brands', (_req, res: Response<{ data: Brand[] }>) => {
  res.json({ data: brands })
})

app.get('/api/brands/:slug', (req, res: Response<{ data: Brand } | ApiError>) => {
  const brand = brands.find((item) => item.slug === req.params.slug)
  if (!brand) return fail(res, 404, 'BRAND_NOT_FOUND', 'Marka bulunamadı.')
  res.json({ data: brand })
})

app.get('/api/campaigns', (_req, res: Response<{ data: Campaign[] }>) => {
  res.json({ data: campaigns })
})

app.get('/api/campaigns/:slug', (req, res: Response<{ data: Campaign } | ApiError>) => {
  const campaign = campaigns.find((item) => item.slug === req.params.slug)
  if (!campaign) return fail(res, 404, 'CAMPAIGN_NOT_FOUND', 'Kampanya bulunamadı.')
  res.json({ data: campaign })
})

app.get('/api/banners', (_req, res: Response<{ data: Banner[] }>) => {
  res.json({ data: banners })
})

app.get('/api/search/suggestions', (req, res: Response<{ data: Suggestion[] }>) => {
  const query = req.query
  if (!('q' in query) || Object.keys(query).some((key) => key !== 'q' && key !== 'limit')) {
    throw new QueryError('Öneriler için q zorunludur. Yalnızca q ve limit kullanılabilir.')
  }
  const { data } = listProducts({ limit: '5', ...query })
  res.json({ data: data.map(({ id, name, brand }) => ({ id, name, brand, href: `/urun/${id}` })) })
})

app.get('/api/products/:id/related', (req, res: Response<{ data: Product[] } | ApiError>) => {
  const product = products.find((item) => item.id === req.params.id)
  if (!product) return fail(res, 404, 'PRODUCT_NOT_FOUND', 'Ürün bulunamadı.')
  const data = products.filter((item) =>
    item.categorySlug === product.categorySlug && item.id !== product.id,
  )
  res.json({ data })
})

app.get('/api/products/:id/variants', (req, res: Response<{ data: ProductVariants | null } | ApiError>) => {
  const { id } = req.params
  if (!products.some((item) => item.id === id)) {
    return fail(res, 404, 'PRODUCT_NOT_FOUND', 'Ürün bulunamadı.')
  }
  const group = variants.find((item) => item.options.some((option) => option.id === id))
  if (!group) return void res.json({ data: null })
  const options = group.options.flatMap((option) => {
    const product = products.find((item) => item.id === option.id)
    return product ? [{ ...option, price: product.price }] : []
  })
  res.json({ data: { label: group.label, options } })
})

app.use((_req, res) => fail(res, 404, 'NOT_FOUND', 'Adres bulunamadı.'))

app.use((error: unknown, _req: Request, res: Response<ApiError>, _next: NextFunction) => {
  void _next // Express recognizes an error handler by its four parameters.
  if (error instanceof QueryError) return fail(res, 400, 'INVALID_QUERY', error.message)
  if (error instanceof URIError) return fail(res, 400, 'INVALID_URI', 'Geçersiz adres.')
  fail(res, 500, 'INTERNAL_ERROR', 'İstek işlenemedi.')
})
