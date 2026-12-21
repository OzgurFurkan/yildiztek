import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import categories from './data/categories.json' with { type: 'json' }
import products from './data/products.json' with { type: 'json' }
import { listProducts, QueryError, type Product } from '#api-products'

type Category = (typeof categories)[number]
type ApiError = { error: { code: string; message: string } }

function fail(res: Response<ApiError>, status: number, code: string, message: string): void {
  res.status(status).json({ error: { code, message } })
}

export const app = express()
app.disable('x-powered-by')
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'HEAD'],
}))

app.get('/api/products', (req, res: Response<ReturnType<typeof listProducts>>) => {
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

app.use((_req, res) => fail(res, 404, 'NOT_FOUND', 'Adres bulunamadı.'))

app.use((error: unknown, _req: Request, res: Response<ApiError>, _next: NextFunction) => {
  if (error instanceof QueryError) return fail(res, 400, 'INVALID_QUERY', error.message)
  if (error instanceof URIError) return fail(res, 400, 'INVALID_URI', 'Geçersiz adres.')
  fail(res, 500, 'INTERNAL_ERROR', 'İstek işlenemedi.')
})
