import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import { delay, HttpResponse, http } from 'msw'

import {
  type Customer,
  customers,
  isEnglishRequest,
  type Order,
  orders,
} from '../db'

type CustomerInput = Omit<
  Customer,
  'id' | 'ordersCount' | 'totalSpent' | 'joinedAt'
>

const message = (request: Request, fa: string, en: string) =>
  isEnglishRequest(request) ? en : fa

const notFound = (request: Request) =>
  HttpResponse.json(
    { message: message(request, 'مشتری پیدا نشد.', 'Customer not found.') },
    { status: 404 },
  )

// A rule only the server knows: customer emails are unique.
const emailTaken = (email: string, exceptId?: string) =>
  customers.some(
    (c) =>
      c.email.toLowerCase() === email.trim().toLowerCase() && c.id !== exceptId,
  )

const emailTakenResponse = (request: Request) =>
  HttpResponse.json(
    {
      message: message(request, 'اطلاعات نامعتبر است.', 'Invalid input.'),
      errors: {
        email: message(
          request,
          'این ایمیل قبلاً ثبت شده است.',
          'This email is already registered.',
        ),
      },
    },
    { status: 422 },
  )

const vipRefusal = (request: Request) =>
  HttpResponse.json(
    {
      message: message(
        request,
        'مشتری ویژه را نمی‌توان حذف کرد.',
        'VIP customers cannot be deleted.',
      ),
    },
    { status: 409 },
  )

const includes = (value: string, q: string) =>
  normalizeSearchText(value).includes(q)

/**
 * GET /api/customers?page&size&sort=field.dir&q&tier=a,b&active&joined_from&joined_to — offset
 * pagination.
 */
const list = http.get('/api/customers', async ({ request }) => {
  await delay(250)
  const params = new URL(request.url).searchParams
  const page = Number(params.get('page') ?? 1)
  const size = Number(params.get('size') ?? 20)
  const tiers = params.get('tier')?.split(',').filter(Boolean) ?? []
  const active = params.get('active')
  const q = normalizeSearchText(params.get('q') ?? '')
  const from = params.get('joined_from')
  const to = params.get('joined_to')
  const [field, dir] = (params.get('sort') ?? 'joinedAt.desc').split('.') as [
    keyof Customer,
    'asc' | 'desc',
  ]

  const rows = customers
    .filter((c) => tiers.length === 0 || tiers.includes(c.tier))
    .filter((c) => active === null || c.active === (active === 'true'))
    .filter((c) => (!from || c.joinedAt >= from) && (!to || c.joinedAt <= to))
    .filter(
      (c) =>
        !q ||
        [c.name, c.nameEn, c.email, c.phone, c.city, c.cityEn].some((value) =>
          includes(value, q),
        ),
    )
    .toSorted(
      (a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1),
    )

  return HttpResponse.json({
    items: rows.slice((page - 1) * size, page * size),
    total: rows.length,
  })
})

const get = http.get('/api/customers/:id', ({ params, request }) => {
  const customer = customers.find((c) => c.id === params.id)
  return customer ? HttpResponse.json(customer) : notFound(request)
})

/** GET /api/customers/:id/orders — the customer's orders (newest first). */
const listOrders = http.get(
  '/api/customers/:id/orders',
  async ({ params, request }) => {
    await delay(150)
    const customer = customers.find((c) => c.id === params.id)
    if (!customer) return notFound(request)
    const rows: Order[] = orders
      .filter((o) => o.customerId === customer.id)
      .toReversed()
    return HttpResponse.json(rows)
  },
)

const create = http.post('/api/customers', async ({ request }) => {
  const input = (await request.json()) as CustomerInput
  if (emailTaken(input.email)) return emailTakenResponse(request)

  const nextId =
    customers.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1
  const customer: Customer = {
    ...input,
    id: String(nextId),
    ordersCount: 0,
    totalSpent: 0,
    joinedAt: new Date().toISOString().slice(0, 10),
  }
  customers.unshift(customer)
  return HttpResponse.json(customer, { status: 201 })
})

const update = http.put('/api/customers/:id', async ({ params, request }) => {
  const id = String(params.id)
  const index = customers.findIndex((c) => c.id === id)
  if (index === -1) return notFound(request)

  const input = (await request.json()) as CustomerInput
  if (emailTaken(input.email, id)) return emailTakenResponse(request)

  customers[index] = { ...customers[index], ...input, id }
  return HttpResponse.json(customers[index])
})

const remove = http.delete('/api/customers/:id', ({ params, request }) => {
  const index = customers.findIndex((c) => c.id === params.id)
  if (index === -1) return notFound(request)
  // A rule only the server knows: VIP customers stay.
  if (customers[index].tier === 'vip') return vipRefusal(request)
  customers.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

/** POST /api/customers/bulk-delete { ids } — removes the customers that may be removed. */
const removeMany = http.post(
  '/api/customers/bulk-delete',
  async ({ request }) => {
    const { ids } = (await request.json()) as { ids: string[] }
    const blocked = customers.filter(
      (c) => ids.includes(c.id) && c.tier === 'vip',
    )
    if (blocked.length) {
      return HttpResponse.json(
        {
          message: message(
            request,
            `${toPersianDigits(String(blocked.length))} مشتری ویژه در انتخاب است و حذف نمی‌شود.`,
            `${blocked.length} VIP customer(s) in the selection cannot be deleted.`,
          ),
        },
        { status: 409 },
      )
    }
    for (const id of ids) {
      const index = customers.findIndex((c) => c.id === id)
      if (index !== -1) customers.splice(index, 1)
    }
    return new HttpResponse(null, { status: 204 })
  },
)

export const customerHandlers = [
  list,
  removeMany,
  listOrders,
  get,
  create,
  update,
  remove,
]
