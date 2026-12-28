import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import { delay, HttpResponse, http } from 'msw'

import { buildCsv } from '@/utils/csv'

import {
  customers,
  isEnglishRequest,
  type Order,
  type OrderItem,
  type OrderStatus,
  orders,
  orderTotal,
  products,
} from '../db'
import { nextHistory } from '../orderHistory'

/** What the client sends: ids and amounts. The server adds the names, the prices and the total. */
type OrderInput = Pick<
  Order,
  | 'code'
  | 'customerId'
  | 'status'
  | 'paymentMethod'
  | 'shippingFee'
  | 'createdAt'
  | 'note'
> & { items: Pick<OrderItem, 'productId' | 'qty'>[] }

/** The stored order for an input; `previous` keeps the prices and address of an edited order. */
function toOrder(id: string, input: OrderInput, previous?: Order): Order {
  const customer = customers.find((c) => c.id === input.customerId)
  const items = input.items.flatMap(({ productId, qty }) => {
    const known = previous?.items.find((item) => item.productId === productId)
    if (known) return [{ ...known, qty }]
    const product = products.find((p) => p.id === productId)
    if (!product) return []
    const { name, nameEn, price } = product
    return [{ productId, name, nameEn, qty, price }]
  })
  const sameCustomer = previous?.customerId === input.customerId
  return {
    ...input,
    id,
    customer: customer?.name ?? previous?.customer ?? '',
    customerEn: customer?.nameEn ?? previous?.customerEn ?? '',
    address: (sameCustomer && previous?.address) || (customer?.city ?? ''),
    addressEn:
      (sameCustomer && previous?.addressEn) || (customer?.cityEn ?? ''),
    items,
    total: orderTotal(items, input.shippingFee),
    noteEn:
      input.note === previous?.note ? (previous?.noteEn ?? '') : input.note,
    history: nextHistory(input, previous),
  }
}

const notFound = (request: Request) =>
  HttpResponse.json(
    {
      message: isEnglishRequest(request)
        ? 'Order not found.'
        : 'سفارش پیدا نشد.',
    },
    { status: 404 },
  )

// A rule only the server knows: order codes are unique.
const codeTaken = (code: string, exceptId?: string) =>
  orders.some((o) => o.code === code && o.id !== exceptId)

const codeTakenResponse = (request: Request) => {
  const en = isEnglishRequest(request)
  return HttpResponse.json(
    {
      message: en ? 'Validation failed.' : 'اطلاعات نامعتبر است.',
      errors: {
        code: en
          ? 'This order code is already taken.'
          : 'این کد قبلاً ثبت شده است.',
      },
    },
    { status: 422 },
  )
}

const STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled']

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
    'code' | 'total' | 'createdAt',
    'asc' | 'desc',
  ]

  const needle = q ? normalizeSearchText(q) : ''
  // Everything except the status filter: the status strip counts over this set.
  const matching = orders
    .filter((o) => (!from || o.createdAt >= from) && (!to || o.createdAt <= to))
    .filter(
      (o) =>
        !needle ||
        normalizeSearchText(o.code).includes(needle) ||
        normalizeSearchText(o.customer).includes(needle) ||
        normalizeSearchText(o.customerEn).includes(needle),
    )
  const counts = Object.fromEntries(
    STATUSES.map((s) => [s, matching.filter((o) => o.status === s).length]),
  ) as Record<OrderStatus, number>
  const sums = Object.fromEntries(
    STATUSES.map((s) => [
      s,
      matching
        .filter((o) => o.status === s)
        .reduce((total, o) => total + o.total, 0),
    ]),
  ) as Record<OrderStatus, number>

  const rows = matching
    .filter((o) => statuses.length === 0 || statuses.includes(o.status))
    .toSorted(
      (a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1),
    )

  return HttpResponse.json({
    items: rows.slice((page - 1) * size, page * size),
    total: rows.length,
    counts,
    sums,
  })
})

/**
 * GET /api/orders/totals?created_from&created_to&by=day|status — how many orders and how much money
 * (cancelled orders left out), whole and split.
 */
const totals = http.get('/api/orders/totals', async ({ request }) => {
  await delay(250)
  const params = new URL(request.url).searchParams
  const from = params.get('created_from') ?? ''
  const to = params.get('created_to') ?? '9999'
  const by = params.get('by')

  const matching = orders.filter(
    (o) => o.createdAt >= from && o.createdAt <= to,
  )
  const sum = (list: Order[]) => ({
    count: list.length,
    revenue: list
      .filter((o) => o.status !== 'cancelled')
      .reduce((total, o) => total + o.total, 0),
  })
  const days: string[] = []
  for (let day = from; from && day <= to && days.length < 400;) {
    days.push(day)
    const next = new Date(`${day}T00:00:00Z`)
    next.setUTCDate(next.getUTCDate() + 1)
    day = next.toISOString().slice(0, 10)
  }
  const keys = by === 'day' ? days : by === 'status' ? STATUSES : []
  return HttpResponse.json({
    ...sum(matching),
    points: keys.map((key) => ({
      key,
      ...sum(
        matching.filter((o) => (by === 'day' ? o.createdAt : o.status) === key),
      ),
    })),
  })
})

/** GET /api/orders/next-code — suggests the next unused `ORD-XXXX` code. */
const nextCode = http.get('/api/orders/next-code', () => {
  const max = orders.reduce((highest, order) => {
    const match = /^ORD-(\d+)$/.exec(order.code)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 1000)
  return HttpResponse.json({
    code: `ORD-${String(max + 1).padStart(4, '0')}`,
  })
})

const get = http.get('/api/orders/:id', ({ params, request }) => {
  const order = orders.find((o) => o.id === params.id)
  return order ? HttpResponse.json(order) : notFound(request)
})

// Only goes up: `orders.length + 1` would repeat an id after a delete.
let nextId = orders.length + 1

const create = http.post('/api/orders', async ({ request }) => {
  const input = (await request.json()) as OrderInput
  if (codeTaken(input.code)) return codeTakenResponse(request)

  const order = toOrder(String(nextId++), input)
  orders.unshift(order)
  return HttpResponse.json(order, { status: 201 })
})

const update = http.put('/api/orders/:id', async ({ params, request }) => {
  const id = String(params.id)
  const index = orders.findIndex((o) => o.id === id)
  if (index === -1) return notFound(request)

  const input = (await request.json()) as OrderInput
  if (codeTaken(input.code, id)) return codeTakenResponse(request)

  orders[index] = toOrder(id, input, orders[index])
  return HttpResponse.json(orders[index])
})

const remove = http.delete('/api/orders/:id', ({ params, request }) => {
  const index = orders.findIndex((o) => o.id === params.id)
  if (index === -1) return notFound(request)
  // A rule only the server knows: shipped orders stay.
  if (orders[index].status === 'shipped') {
    return HttpResponse.json(
      {
        message: isEnglishRequest(request)
          ? 'Shipped orders cannot be deleted.'
          : 'سفارش ارسال‌شده را نمی‌توان حذف کرد.',
      },
      { status: 409 },
    )
  }
  orders.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

/** PATCH /api/orders/:id/status { status, note? } — moves an order to another status. */
const setStatus = http.patch(
  '/api/orders/:id/status',
  async ({ params, request }) => {
    const index = orders.findIndex((o) => o.id === params.id)
    if (index === -1) return notFound(request)

    const { status, note } = (await request.json()) as {
      status: OrderStatus
      note?: string
    }
    const order = orders[index]
    orders[index] = {
      ...order,
      status,
      // Only cancelled orders carry a reason.
      note: status === 'cancelled' ? (note ?? order.note) : '',
      noteEn: status === 'cancelled' ? (note ?? order.noteEn) : '',
      history: nextHistory({ ...order, status }, order),
    }
    return HttpResponse.json(orders[index])
  },
)

/** POST /api/orders/bulk-delete { ids } — removes the orders that may be removed. */
const removeMany = http.post('/api/orders/bulk-delete', async ({ request }) => {
  const { ids } = (await request.json()) as { ids: string[] }
  const blocked = orders.filter(
    (o) => ids.includes(o.id) && o.status === 'shipped',
  )
  if (blocked.length) {
    return HttpResponse.json(
      {
        message: isEnglishRequest(request)
          ? `${blocked.length} shipped order(s) cannot be deleted.`
          : `${toPersianDigits(String(blocked.length))} سفارش ارسال‌شده در انتخاب است و حذف نمی‌شود.`,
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

/** GET /api/orders/export — server-side CSV export of every order matching the active filters. */
const exportCsv = http.get('/api/orders/export', async ({ request }) => {
  await delay(180)
  const params = new URL(request.url).searchParams
  const statuses = params.get('status')?.split(',').filter(Boolean) ?? []
  const q = params.get('q')?.trim()
  const from = params.get('created_from')
  const to = params.get('created_to')
  const [field, dir] = (params.get('sort') ?? 'createdAt.desc').split('.') as [
    'code' | 'total' | 'createdAt',
    'asc' | 'desc',
  ]
  const en = isEnglishRequest(request)
  const needle = q ? normalizeSearchText(q) : ''

  const rows = orders
    .filter((o) => (!from || o.createdAt >= from) && (!to || o.createdAt <= to))
    .filter(
      (o) =>
        !needle ||
        normalizeSearchText(o.code).includes(needle) ||
        normalizeSearchText(o.customer).includes(needle) ||
        normalizeSearchText(o.customerEn).includes(needle),
    )
    .filter((o) => statuses.length === 0 || statuses.includes(o.status))
    .toSorted(
      (a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1),
    )

  const headers = en
    ? ['Code', 'Customer', 'Status', 'Total', 'Created At']
    : ['کد', 'مشتری', 'وضعیت', 'مبلغ', 'تاریخ ثبت']
  const csv = buildCsv(
    headers,
    rows.map((o) => [
      o.code,
      en ? o.customerEn : o.customer,
      o.status,
      o.total,
      o.createdAt,
    ]),
  )
  return new HttpResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="orders-all.csv"',
    },
  })
})

export const orderHandlers = [
  list,
  exportCsv,
  totals,
  nextCode,
  removeMany,
  setStatus,
  get,
  create,
  update,
  remove,
]
