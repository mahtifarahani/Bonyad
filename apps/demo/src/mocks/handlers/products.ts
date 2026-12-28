import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { http, HttpResponse } from 'msw'

import { isEnglishRequest, orders, products, type Product } from '../db'

type ProductInput = Omit<Product, 'id' | 'updatedAt' | 'lowStockThreshold'>

const list = http.get('/api/products', ({ request }) => {
  const params = new URL(request.url).searchParams
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1)
  const size = Math.max(1, Math.trunc(Number(params.get('size'))) || 12)
  const q = normalizeSearchText(params.get('q') ?? '')
  const categories = params.get('category')?.split(',').filter(Boolean) ?? []
  const statuses = params.get('status')?.split(',').filter(Boolean) ?? []
  const featured = params.get('featured')
  const sort = params.get('sort') ?? '-updatedAt'
  const [field, direction] = sort.replace(/^-/, '').split('.')
  const descending = sort.startsWith('-') || direction === 'desc'
  const rows = products.filter(
    (product) =>
      (!q ||
        [
          product.sku,
          product.name,
          product.nameEn,
          ...product.tags.flatMap((tag) => [tag.fa, tag.en]),
        ].some((value) => normalizeSearchText(value).includes(q))) &&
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

/** GET /api/products/tags — the tags in use, for suggestions. */
const listTags = http.get('/api/products/tags', () =>
  HttpResponse.json([
    ...new Map(
      products.flatMap(({ tags }) => tags.map((tag) => [tag.fa, tag])),
    ).values(),
  ]),
)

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

const get = http.get('/api/products/:id', ({ params, request }) => {
  const product = products.find((item) => item.id === params.id)
  if (!product) return notFound(request)

  let totalUnitsSold = 0
  let totalRevenue = 0
  const sales: {
    orderId: string
    orderCode: string
    customerId: string
    customer: string
    customerEn: string
    qty: number
    unitPrice: number
    total: number
    status: string
    createdAt: string
  }[] = []

  const sortedOrders = orders.toSorted(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) || Number(b.id) - Number(a.id),
  )

  for (const order of sortedOrders) {
    const line = order.items.find((item) => item.productId === product.id)
    if (!line) continue
    const lineTotal = line.price * line.qty
    if (order.status !== 'cancelled') {
      totalUnitsSold += line.qty
      totalRevenue += lineTotal
    }
    if (sales.length < 6) {
      sales.push({
        orderId: order.id,
        orderCode: order.code,
        customerId: order.customerId,
        customer: order.customer,
        customerEn: order.customerEn,
        qty: line.qty,
        unitPrice: line.price,
        total: lineTotal,
        status: order.status,
        createdAt: order.createdAt,
      })
    }
  }

  return HttpResponse.json({
    ...product,
    totalUnitsSold,
    totalRevenue,
    recentSales: sales,
  })
})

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

const updateStock = http.patch(
  '/api/products/:id/stock',
  async ({ params, request }) => {
    const index = products.findIndex((product) => product.id === params.id)
    if (index === -1) return notFound(request)
    const { stock } = (await request.json()) as { stock: number }
    const nextStock = Math.max(0, Math.trunc(Number(stock) || 0))
    const current = products[index]
    const nextStatus =
      nextStock === 0
        ? 'out_of_stock'
        : current.status === 'out_of_stock'
          ? 'active'
          : current.status
    const updated: Product = {
      ...current,
      stock: nextStock,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    }
    products[index] = updated
    return HttpResponse.json(updated)
  },
)

const remove = http.delete('/api/products/:id', ({ params, request }) => {
  const index = products.findIndex((product) => product.id === params.id)
  if (index === -1) return notFound(request)
  products.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

export const productHandlers = [
  list,
  listTags,
  updateStock,
  get,
  create,
  update,
  remove,
]
