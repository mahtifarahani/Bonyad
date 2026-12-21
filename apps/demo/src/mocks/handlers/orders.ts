import { delay, HttpResponse, http } from 'msw'

import { type Order, orders } from '../db'

type OrderInput = Omit<Order, 'id'>

const notFound = () =>
  HttpResponse.json({ message: 'سفارش پیدا نشد.' }, { status: 404 })

// A rule only the server knows: order codes are unique.
const codeTaken = (code: string, exceptId?: string) =>
  orders.some((o) => o.code === code && o.id !== exceptId)

const codeTakenResponse = () =>
  HttpResponse.json(
    {
      message: 'اطلاعات نامعتبر است.',
      errors: { code: 'این کد قبلاً ثبت شده است.' },
    },
    { status: 422 },
  )

/**
 * GET /api/orders?page&size&sort=field.dir&status=a,b&q&created_from&created_to — offset
 * pagination.
 */
const list = http.get('/api/orders', async ({ request }) => {
  await delay(250)
  const params = new URL(request.url).searchParams
  const page = Number(params.get('page') ?? 1)
  const size = Number(params.get('size') ?? 20)
  const statuses = params.get('status')?.split(',').filter(Boolean) ?? []
  const q = params.get('q')?.trim()
  const from = params.get('created_from')
  const to = params.get('created_to')
  const [field, dir] = (params.get('sort') ?? 'createdAt.desc').split('.') as [
    keyof Order,
    'asc' | 'desc',
  ]

  const rows = orders
    .filter((o) => statuses.length === 0 || statuses.includes(o.status))
    .filter((o) => (!from || o.createdAt >= from) && (!to || o.createdAt <= to))
    .filter((o) => !q || o.code.includes(q) || o.customer.includes(q))
    .toSorted(
      (a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1),
    )

  return HttpResponse.json({
    items: rows.slice((page - 1) * size, page * size),
    total: rows.length,
  })
})

const get = http.get('/api/orders/:id', ({ params }) => {
  const order = orders.find((o) => o.id === params.id)
  return order ? HttpResponse.json(order) : notFound()
})

const create = http.post('/api/orders', async ({ request }) => {
  const input = (await request.json()) as OrderInput
  if (codeTaken(input.code)) return codeTakenResponse()

  const order = { ...input, id: String(orders.length + 1) }
  orders.unshift(order)
  return HttpResponse.json(order, { status: 201 })
})

const update = http.put('/api/orders/:id', async ({ params, request }) => {
  const id = String(params.id)
  const index = orders.findIndex((o) => o.id === id)
  if (index === -1) return notFound()

  const input = (await request.json()) as OrderInput
  if (codeTaken(input.code, id)) return codeTakenResponse()

  orders[index] = { ...input, id }
  return HttpResponse.json(orders[index])
})

const remove = http.delete('/api/orders/:id', ({ params }) => {
  const index = orders.findIndex((o) => o.id === params.id)
  if (index === -1) return notFound()
  // A rule only the server knows: shipped orders stay.
  if (orders[index].status === 'shipped') {
    return HttpResponse.json(
      { message: 'سفارش ارسال‌شده را نمی‌توان حذف کرد.' },
      { status: 409 },
    )
  }
  orders.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

/** POST /api/orders/bulk-delete { ids } — removes the orders that may be removed. */
const removeMany = http.post('/api/orders/bulk-delete', async ({ request }) => {
  const { ids } = (await request.json()) as { ids: string[] }
  const blocked = orders.filter(
    (o) => ids.includes(o.id) && o.status === 'shipped',
  )
  if (blocked.length) {
    return HttpResponse.json(
      {
        message: `${blocked.length} سفارش ارسال‌شده در انتخاب است و حذف نمی‌شود.`,
      },
      { status: 409 },
    )
  }
  for (const id of ids) {
    const index = orders.findIndex((o) => o.id === id)
    if (index !== -1) orders.splice(index, 1)
  }
  return new HttpResponse(null, { status: 204 })
})

export const orderHandlers = [list, removeMany, get, create, update, remove]
