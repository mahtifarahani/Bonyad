import { createFormatters } from '@bonyad/ui/lib/locale'
import { delay, HttpResponse, http } from 'msw'

import {
  customers,
  daysAgo,
  isEnglishRequest,
  type Order,
  type OrderStatus,
  orders,
  type ProductCategory,
  products,
} from '../db'

export type DashboardRange = '30d' | '6m' | '12m'
export type ReportPreset = '30d' | '90d' | '6m' | '12m'

const DAY = 86_400_000
const STATUS_LIST: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled']
const CATEGORY_LIST: ProductCategory[] = [
  'books',
  'audio',
  'accessories',
  'stationery',
]

const faFormatters = createFormatters('fa-IR')
const enFormatters = createFormatters('en-US')

const persianMonthKeyFmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
  year: 'numeric',
  month: '2-digit',
  timeZone: 'UTC',
})
const gregoryMonthKeyFmt = new Intl.DateTimeFormat('en-US-u-ca-gregory', {
  year: 'numeric',
  month: '2-digit',
  timeZone: 'UTC',
})
const persianMonthLabelFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'short',
  timeZone: 'UTC',
})
const gregoryMonthLabelFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  timeZone: 'UTC',
})

function isoToUtcMs(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function utcMsToIso(ms: number) {
  return new Date(ms).toISOString().slice(0, 10)
}

function monthKeyOf(ms: number, calendar: 'persian' | 'gregory') {
  const fmt = calendar === 'persian' ? persianMonthKeyFmt : gregoryMonthKeyFmt
  const parts = fmt.formatToParts(new Date(ms))
  const year = parts.find((p) => p.type === 'year')?.value ?? '0000'
  const month = parts.find((p) => p.type === 'month')?.value ?? '00'
  return `${year}-${month}`
}

function monthLabelOf(ms: number, calendar: 'persian' | 'gregory') {
  const fmt =
    calendar === 'persian' ? persianMonthLabelFmt : gregoryMonthLabelFmt
  return fmt.format(new Date(ms))
}

function dayLabelOf(iso: string, calendar: 'persian' | 'gregory') {
  const formatters = calendar === 'persian' ? faFormatters : enFormatters
  return formatters.formatDate(iso, { day: 'numeric', month: 'short' })
}

function pctChange(current: number, previous: number | null): number | null {
  if (previous === null || previous === 0) return null
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

function filterOrdersByDate(fromIso: string, toIso: string) {
  return orders.filter(
    (order) => order.createdAt >= fromIso && order.createdAt <= toIso,
  )
}

interface TimeBucket {
  key: string
  label: string
  from: string
  to: string
  revenue: number
  orders: number
  avgOrder: number
  cancelledCount: number
  cancelledRate: number
  partial: boolean
}

function buildTimeSeries(
  scopedOrders: Order[],
  fromIso: string,
  toIso: string,
  calendar: 'persian' | 'gregory',
): TimeBucket[] {
  const fromMs = isoToUtcMs(fromIso)
  const toMs = isoToUtcMs(toIso)
  const spanDays = Math.max(1, Math.round((toMs - fromMs) / DAY) + 1)
  const todayIso = daysAgo(0)

  const buckets: {
    key: string
    label: string
    from: string
    to: string
    partial: boolean
  }[] = []

  if (spanDays <= 45) {
    // 6 date-aligned windows for short ranges (e.g. 5-day intervals across 30 days).
    const bucketCount = Math.min(6, spanDays)
    const step = spanDays / bucketCount
    for (let i = 0; i < bucketCount; i++) {
      const startMs = fromMs + Math.floor(i * step) * DAY
      const endMs =
        i === bucketCount - 1
          ? toMs
          : fromMs + (Math.floor((i + 1) * step) - 1) * DAY
      const start = utcMsToIso(startMs)
      const end = utcMsToIso(Math.max(startMs, endMs))
      buckets.push({
        key: start,
        label: dayLabelOf(start, calendar),
        from: start,
        to: end,
        partial: i === bucketCount - 1 && end >= todayIso,
      })
    }
  } else {
    // Walk day-by-day to bucket strictly by real Jalali or Gregorian calendar months.
    const byMonth = new Map<
      string,
      { label: string; from: string; to: string }
    >()
    for (let ms = fromMs; ms <= toMs; ms += DAY) {
      const iso = utcMsToIso(ms)
      const key = monthKeyOf(ms, calendar)
      const existing = byMonth.get(key)
      if (existing) {
        existing.to = iso
      } else {
        byMonth.set(key, {
          label: monthLabelOf(ms, calendar),
          from: iso,
          to: iso,
        })
      }
    }
    const entries = [...byMonth.entries()]
    const tomorrowKey = monthKeyOf(isoToUtcMs(todayIso) + DAY, calendar)
    for (const [index, [key, value]] of entries.entries()) {
      const isLast = index === entries.length - 1
      buckets.push({
        key,
        label: value.label,
        from: value.from,
        to: value.to,
        partial: isLast && value.to >= todayIso && key === tomorrowKey,
      })
    }
  }

  return buckets.map((bucket) => {
    const inBucket = scopedOrders.filter(
      (order) => order.createdAt >= bucket.from && order.createdAt <= bucket.to,
    )
    const valid = inBucket.filter((order) => order.status !== 'cancelled')
    const revenue = valid.reduce((sum, order) => sum + order.total, 0)
    const cancelledCount = inBucket.length - valid.length
    const avgOrder = valid.length > 0 ? Math.round(revenue / valid.length) : 0
    const cancelledRate =
      inBucket.length > 0
        ? Number(((cancelledCount / inBucket.length) * 100).toFixed(1))
        : 0
    return {
      ...bucket,
      revenue,
      orders: inBucket.length,
      avgOrder,
      cancelledCount,
      cancelledRate,
    }
  })
}

function summarizePeriod(list: Order[]) {
  const valid = list.filter((order) => order.status !== 'cancelled')
  const revenue = valid.reduce((sum, order) => sum + order.total, 0)
  const ordersCount = list.length
  const avgOrderValue =
    valid.length > 0 ? Math.round(revenue / valid.length) : 0
  const buyingCustomers = new Set(valid.map((order) => order.customerId)).size
  const fulfilled = list.filter(
    (order) => order.status === 'paid' || order.status === 'shipped',
  ).length
  const fulfillmentRate =
    ordersCount > 0 ? Number(((fulfilled / ordersCount) * 100).toFixed(1)) : 0
  const cancelledCount = list.filter(
    (order) => order.status === 'cancelled',
  ).length
  const cancelledRate =
    ordersCount > 0
      ? Number(((cancelledCount / ordersCount) * 100).toFixed(1))
      : 0

  return {
    revenue,
    ordersCount,
    avgOrderValue,
    buyingCustomers,
    fulfillmentRate,
    cancelledCount,
    cancelledRate,
  }
}

function parseRange(value: string | null): DashboardRange {
  if (value === '30d' || value === '6m' || value === '12m') return value
  return '6m'
}

const RANGE_DAYS: Record<DashboardRange, number> = {
  '30d': 30,
  '6m': 180,
  '12m': 360,
}

const PRESET_DAYS: Record<ReportPreset, number> = {
  '30d': 30,
  '90d': 90,
  '6m': 180,
  '12m': 360,
}

const getDashboard = http.get('/api/dashboard', async ({ request }) => {
  await delay(150)
  const range = parseRange(new URL(request.url).searchParams.get('range'))
  const calendar = isEnglishRequest(request) ? 'gregory' : 'persian'

  const days = RANGE_DAYS[range]
  const toIso = daysAgo(0)
  const fromIso = daysAgo(days - 1)
  const scopedOrders = filterOrdersByDate(fromIso, toIso)

  // Real previous-period comparison (omitted for 12m where no prior year exists in seed data).
  const prevToIso = daysAgo(days)
  const prevFromIso = daysAgo(days * 2 - 1)
  const prevOrders =
    range === '12m' ? [] : filterOrdersByDate(prevFromIso, prevToIso)
  const hasPrevious = prevOrders.length > 0

  const current = summarizePeriod(scopedOrders)
  const previous = hasPrevious ? summarizePeriod(prevOrders) : null

  const pendingOrders = orders.filter((order) => order.status === 'pending')
  const toShipOrders = orders.filter((order) => order.status === 'paid')
  const outOfStockProducts = products.filter((product) => product.stock === 0)
  const lowOnlyProducts = products.filter(
    (product) =>
      product.stock > 0 && product.stock <= product.lowStockThreshold,
  )

  const revenueSeries = buildTimeSeries(
    scopedOrders,
    fromIso,
    toIso,
    calendar,
  ).map(({ key, label, from, to, revenue, orders: count, partial }) => ({
    key,
    label,
    from,
    to,
    revenue,
    orders: count,
    partial,
  }))

  const statusBreakdown = STATUS_LIST.map((status) => {
    const matching = scopedOrders.filter((order) => order.status === status)
    return {
      status,
      count: matching.length,
      revenue: matching.reduce((sum, order) => sum + order.total, 0),
    }
  })

  const sortedOrders = orders.toSorted(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) || Number(b.id) - Number(a.id),
  )

  const recentOrders = sortedOrders.slice(0, 6).map((order) => ({
    id: order.id,
    code: order.code,
    customerId: order.customerId,
    customer: order.customer,
    customerEn: order.customerEn ?? order.customer,
    status: order.status,
    total: order.total,
    createdAt: order.createdAt,
  }))

  const lowStockProducts = products
    .filter((product) => product.stock <= product.lowStockThreshold)
    .toSorted((a, b) => a.stock - b.stock)
    .slice(0, 5)
    .map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      nameEn: product.nameEn,
      stock: product.stock,
      lowStockThreshold: product.lowStockThreshold,
      category: product.category,
    }))

  return HttpResponse.json({
    range,
    period: { from: fromIso, to: toIso },
    waiting: {
      pendingOrdersCount: pendingOrders.length,
      pendingOrdersValue: pendingOrders.reduce((sum, o) => sum + o.total, 0),
      toShipOrdersCount: toShipOrders.length,
      toShipOrdersValue: toShipOrders.reduce((sum, o) => sum + o.total, 0),
      outOfStockCount: outOfStockProducts.length,
      lowStockCount: lowOnlyProducts.length,
    },
    kpis: {
      totalRevenue: current.revenue,
      revenueChangePct: pctChange(
        current.revenue,
        previous ? previous.revenue : null,
      ),
      totalOrders: current.ordersCount,
      ordersChangePct: pctChange(
        current.ordersCount,
        previous ? previous.ordersCount : null,
      ),
      avgOrderValue: current.avgOrderValue,
      avgOrderValueChangePct: pctChange(
        current.avgOrderValue,
        previous ? previous.avgOrderValue : null,
      ),
      buyingCustomers: current.buyingCustomers,
      buyingCustomersChangePct: pctChange(
        current.buyingCustomers,
        previous ? previous.buyingCustomers : null,
      ),
      fulfillmentRate: current.fulfillmentRate,
      fulfillmentChangePct:
        previous !== null
          ? Number(
              (current.fulfillmentRate - previous.fulfillmentRate).toFixed(1),
            )
          : null,
    },
    revenueSeries,
    statusBreakdown,
    recentOrders,
    lowStockProducts,
  })
})

const getReports = http.get('/api/reports', async ({ request }) => {
  await delay(150)
  const params = new URL(request.url).searchParams
  const calendar = isEnglishRequest(request) ? 'gregory' : 'persian'
  const presetParam = params.get('preset')
  const preset: ReportPreset =
    presetParam === '30d' ||
    presetParam === '90d' ||
    presetParam === '6m' ||
    presetParam === '12m'
      ? presetParam
      : '6m'

  const fromParam = params.get('from')
  const toParam = params.get('to')
  const todayIso = daysAgo(0)

  let fromIso: string
  let toIso: string
  if (fromParam) {
    fromIso = fromParam
    toIso = toParam && toParam >= fromParam ? toParam : todayIso
  } else {
    const days = PRESET_DAYS[preset]
    fromIso = daysAgo(days - 1)
    toIso = todayIso
  }

  const scopedOrders = filterOrdersByDate(fromIso, toIso)
  const spanDays = Math.max(
    1,
    Math.round((isoToUtcMs(toIso) - isoToUtcMs(fromIso)) / DAY) + 1,
  )
  const prevToIso = utcMsToIso(isoToUtcMs(fromIso) - DAY)
  const prevFromIso = utcMsToIso(isoToUtcMs(fromIso) - spanDays * DAY)
  const prevOrders =
    spanDays >= 350 ? [] : filterOrdersByDate(prevFromIso, prevToIso)

  const current = summarizePeriod(scopedOrders)
  const previous = prevOrders.length > 0 ? summarizePeriod(prevOrders) : null

  const series = buildTimeSeries(scopedOrders, fromIso, toIso, calendar)

  const productById = new Map(products.map((product) => [product.id, product]))
  const customerById = new Map(
    customers.map((customer) => [customer.id, customer]),
  )

  const validOrders = scopedOrders.filter(
    (order) => order.status !== 'cancelled',
  )

  // Category breakdown computed strictly from order items.
  const catStats = new Map<
    ProductCategory,
    { revenue: number; units: number; orderIds: Set<string> }
  >(
    CATEGORY_LIST.map((category) => [
      category,
      { revenue: 0, units: 0, orderIds: new Set<string>() },
    ]),
  )

  const productStats = new Map<
    string,
    {
      id: string
      sku: string
      name: string
      nameEn: string
      category: ProductCategory
      revenue: number
      units: number
    }
  >()

  const cityStats = new Map<
    string,
    { city: string; cityEn: string; revenue: number; orders: number }
  >()

  for (const order of validOrders) {
    const customer = customerById.get(order.customerId)
    if (customer) {
      const existingCity = cityStats.get(customer.city)
      if (existingCity) {
        existingCity.revenue += order.total
        existingCity.orders += 1
      } else {
        cityStats.set(customer.city, {
          city: customer.city,
          cityEn: customer.cityEn,
          revenue: order.total,
          orders: 1,
        })
      }
    }

    for (const item of order.items) {
      const product = productById.get(item.productId)
      const category = product?.category ?? 'books'
      const lineTotal = item.price * item.qty

      const catEntry = catStats.get(category)
      if (catEntry) {
        catEntry.revenue += lineTotal
        catEntry.units += item.qty
        catEntry.orderIds.add(order.id)
      }

      const prodEntry = productStats.get(item.productId)
      if (prodEntry) {
        prodEntry.revenue += lineTotal
        prodEntry.units += item.qty
      } else {
        productStats.set(item.productId, {
          id: item.productId,
          sku: product?.sku ?? '',
          name: item.name,
          nameEn: item.nameEn,
          category,
          revenue: lineTotal,
          units: item.qty,
        })
      }
    }
  }

  const totalCategoryRevenue = [...catStats.values()].reduce(
    (sum, item) => sum + item.revenue,
    0,
  )

  const categoryBreakdown = CATEGORY_LIST.map((category) => {
    const entry = catStats.get(category)!
    return {
      category,
      revenue: entry.revenue,
      units: entry.units,
      ordersCount: entry.orderIds.size,
      sharePct:
        totalCategoryRevenue > 0
          ? Number(((entry.revenue / totalCategoryRevenue) * 100).toFixed(1))
          : 0,
      avgItemPrice:
        entry.units > 0 ? Math.round(entry.revenue / entry.units) : 0,
    }
  }).toSorted((a, b) => b.revenue - a.revenue)

  const topProducts = [...productStats.values()]
    .toSorted((a, b) => b.revenue - a.revenue)
    .slice(0, 6)

  const topCities = [...cityStats.values()].toSorted(
    (a, b) => b.revenue - a.revenue,
  )

  return HttpResponse.json({
    period: { from: fromIso, to: toIso },
    summary: {
      revenue: current.revenue,
      revenueChangePct: pctChange(
        current.revenue,
        previous ? previous.revenue : null,
      ),
      orders: current.ordersCount,
      ordersChangePct: pctChange(
        current.ordersCount,
        previous ? previous.ordersCount : null,
      ),
      avgOrderValue: current.avgOrderValue,
      avgOrderValueChangePct: pctChange(
        current.avgOrderValue,
        previous ? previous.avgOrderValue : null,
      ),
      cancelledRate: current.cancelledRate,
      cancelledCount: current.cancelledCount,
      cancelledRateChangePct:
        previous !== null
          ? Number((current.cancelledRate - previous.cancelledRate).toFixed(1))
          : null,
    },
    series,
    categoryBreakdown,
    topProducts,
    topCities,
  })
})

export const dashboardHandlers = [getDashboard, getReports]
