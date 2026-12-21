import { http, HttpResponse } from 'msw'

import { isEnglishRequest, products, type Product } from '../db'

type ProductInput = Omit<Product, 'id' | 'updatedAt' | 'lowStockThreshold'>

const list = http.get('/api/products', ({ request }) => {
  const params = new URL(request.url).searchParams
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1)
  const size = Math.max(1, Math.trunc(Number(params.get('size'))) || 12)
  const q = params.get('q')?.trim().toLowerCase()
  const categories = params.get('category')?.split(',').filter(Boolean) ?? []
  const statuses = params.get('status')?.split(',').filter(Boolean) ?? []
  const featured = params.get('featured')
  const sort = params.get('sort') ?? '-updatedAt'
  const [field, direction] = sort.replace(/^-/, '').split('.')
  const descending = sort.startsWith('-') || direction === 'desc'
  const rows = products.filter(
    (product) =>
      (!q ||
        [product.sku, product.name, product.nameEn].some((value) =>
          value.toLowerCase().includes(q),
        )) &&
      (!categories.length || categories.includes(product.category)) &&
      (!statuses.length || statuses.includes(product.status)) &&
      ((featured !== 'true' && featured !== 'false') ||
        product.featured === (featured === 'true')),
  )
  rows.sort((a, b) => {
    const difference =
      field === 'price' || field === 'stock' || field === 'rating'
        ? a[field] - b[field]
        : a.updatedAt.localeCompare(b.updatedAt)
    return descending ? -difference : difference
  })
  return HttpResponse.json({
    items: rows.slice((page - 1) * size, page * size),
    total: rows.length,
  })
})

function duplicateSku(request: Request, sku: string, id?: string) {
  if (
    !products.some(
      (product) =>
        product.id !== id && product.sku.toLowerCase() === sku.toLowerCase(),
    )
  )
    return
  const en = isEnglishRequest(request)
  return HttpResponse.json(
    {
      message: en
        ? 'Check the product details.'
        : 'اطلاعات محصول را بررسی کنید.',
      errors: {
        sku: en ? 'This SKU is already in use.' : 'این کد کالا قبلاً ثبت شده است.',
      },
    },
    { status: 422 },
  )
}

const notFound = (request: Request) =>
  HttpResponse.json(
    {
      message: isEnglishRequest(request)
        ? 'Product not found.'
        : 'محصول پیدا نشد.',
    },
    { status: 404 },
  )

const create = http.post('/api/products', async ({ request }) => {
  const input = (await request.json()) as ProductInput
  const sku = input.sku.trim()
  const error = duplicateSku(request, sku)
  if (error) return error
  const product: Product = {
    ...input,
    sku,
    id: crypto.randomUUID(),
    lowStockThreshold: 8,
    updatedAt: new Date().toISOString(),
  }
  products.unshift(product)
  return HttpResponse.json(product, { status: 201 })
})

const update = http.put('/api/products/:id', async ({ params, request }) => {
  const input = (await request.json()) as Partial<ProductInput>
  const index = products.findIndex((product) => product.id === params.id)
  if (index === -1) return notFound(request)
  const current = products[index]
  const sku = input.sku?.trim() ?? current.sku
  const error = duplicateSku(request, sku, current.id)
  if (error) return error
  const product = {
    ...current,
    ...input,
    sku,
    id: current.id,
    updatedAt: new Date().toISOString(),
  }
  products[index] = product
  return HttpResponse.json(product)
})

const remove = http.delete('/api/products/:id', ({ params, request }) => {
  const index = products.findIndex((product) => product.id === params.id)
  if (index === -1) return notFound(request)
  products.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

export const productHandlers = [list, create, update, remove]
