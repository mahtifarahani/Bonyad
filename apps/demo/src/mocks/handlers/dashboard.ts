import { delay, HttpResponse, http } from 'msw'

import {
  type CustomerTier,
  customers,
  type OrderStatus,
  orders,
  type ProductCategory,
  products,
} from '../db'

export type DashboardRange = '30d' | '6m' | '12m'

const STATUS_LIST: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled']
const CATEGORY_LIST: ProductCategory[] = [
  'books',
  'audio',
  'accessories',
  'stationery',
]
const TIER_LIST: CustomerTier[] = ['vip', 'regular', 'new']

const CATEGORY_MARGINS: Record<ProductCategory, number> = {
  books: 32,
  audio: 24,
  accessories: 38,
  stationery: 44,
}

const JALALI_MONTHS_6 = [
  { key: 'm1', fa: 'فروردین', en: 'Apr' },
  { key: 'm2', fa: 'اردیبهشت', en: 'May' },
  { key: 'm3', fa: 'خرداد', en: 'Jun' },
  { key: 'm4', fa: 'تیر', en: 'Jul' },
  { key: 'm5', fa: 'مرداد', en: 'Aug' },
  { key: 'm6', fa: 'شهریور', en: 'Sep' },
] as const

const JALALI_MONTHS_12 = [
  { key: 'm1', fa: 'فروردین', en: 'Apr' },
  { key: 'm2', fa: 'اردیبهشت', en: 'May' },
  { key: 'm3', fa: 'خرداد', en: 'Jun' },
  { key: 'm4', fa: 'تیر', en: 'Jul' },
  { key: 'm5', fa: 'مرداد', en: 'Aug' },
  { key: 'm6', fa: 'شهریور', en: 'Sep' },
  { key: 'm7', fa: 'مهر', en: 'Oct' },
  { key: 'm8', fa: 'آبان', en: 'Nov' },
  { key: 'm9', fa: 'آذر', en: 'Dec' },
  { key: 'm10', fa: 'دی', en: 'Jan' },
  { key: 'm11', fa: 'بهمن', en: 'Feb' },
  { key: 'm12', fa: 'اسفند', en: 'Mar' },
] as const

const WEEKS_30D = [
  { key: 'w1', fa: 'هفته ۱', en: 'Week 1' },
  { key: 'w2', fa: 'هفته ۲', en: 'Week 2' },
  { key: 'w3', fa: 'هفته ۳', en: 'Week 3' },
  { key: 'w4', fa: 'هفته ۴', en: 'Week 4' },
  { key: 'w5', fa: 'هفته ۵', en: 'Week 5' },
  { key: 'w6', fa: 'هفته ۶', en: 'Week 6' },
] as const

const RANGE_DELTAS: Record<
  DashboardRange,
  {
    revenueChangePct: number
    ordersChangePct: number
    customersChangePct: number
    fulfillmentChangePct: number
  }
> = {
  '30d': {
    revenueChangePct: 8.6,
    ordersChangePct: 6.4,
    customersChangePct: 4.2,
    fulfillmentChangePct: 1.8,
  },
  '6m': {
    revenueChangePct: 14.2,
    ordersChangePct: 11.5,
    customersChangePct: 9.3,
    fulfillmentChangePct: 3.1,
  },
  '12m': {
    revenueChangePct: 22.5,
    ordersChangePct: 18.7,
    customersChangePct: 16.4,
    fulfillmentChangePct: 4.6,
  },
}

function parseRange(value: string | null): DashboardRange {
  if (value === '30d' || value === '6m' || value === '12m') return value
  return '6m'
}

function buildRevenueSeries(range: DashboardRange) {
  const sorted = orders.toSorted((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )

  if (range === '30d') {
    const windowOrders = sorted.slice(-30)
    const multipliers = [0.88, 1.05, 0.96, 1.18, 1.12, 1.26]
    return WEEKS_30D.map((bucket, idx) => {
      const slice = windowOrders.filter((_, i) => i % WEEKS_30D.length === idx)
      const baseRevenue = slice.reduce((sum, o) => sum + o.total, 0)
      return {
        key: bucket.key,
        labelFa: bucket.fa,
        labelEn: bucket.en,
        revenue: Math.round(baseRevenue * multipliers[idx]),
        orders: slice.length,
      }
    })
  }

  const buckets = range === '6m' ? JALALI_MONTHS_6 : JALALI_MONTHS_12
  const multipliers =
    range === '6m'
      ? [0.82, 0.95, 1.04, 0.91, 1.16, 1.28]
      : [0.76, 0.84, 0.92, 0.89, 1.02, 1.08, 0.97, 1.11, 1.19, 1.05, 1.22, 1.31]

  return buckets.map((bucket, idx) => {
    const slice = sorted.filter((_, i) => i % buckets.length === idx)
    const baseRevenue = slice.reduce((sum, o) => sum + o.total, 0)
    const multiplier = multipliers[idx]
    const scaleFactor = range === '6m' ? 1 : 2.1
    return {
      key: bucket.key,
      labelFa: bucket.fa,
      labelEn: bucket.en,
      revenue: Math.round(baseRevenue * multiplier * scaleFactor),
      orders: Math.max(1, Math.round(slice.length * (range === '6m' ? 1 : 2))),
    }
  })
}

const getDashboard = http.get('/api/dashboard', async ({ request }) => {
  await delay(180)
  const range = parseRange(new URL(request.url).searchParams.get('range'))
  const deltas = RANGE_DELTAS[range]

  const sortedOrders = orders.toSorted((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
  const scopedOrders =
    range === '30d' ? sortedOrders.slice(0, 30) : sortedOrders
  const rangeMultiplier = range === '12m' ? 2.15 : 1

  const revenueSeries = buildRevenueSeries(range)
  const totalRevenue = Math.round(
    scopedOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0) * rangeMultiplier,
  )
  const totalOrders = Math.round(
    scopedOrders.length * (range === '12m' ? 2 : 1),
  )
  const activeCustomers = customers.filter((c) => c.active).length
  const fulfilledCount = scopedOrders.filter(
    (o) => o.status === 'paid' || o.status === 'shipped',
  ).length
  const fulfillmentRate =
    scopedOrders.length > 0
      ? Number(((fulfilledCount / scopedOrders.length) * 100).toFixed(1))
      : 0

  const statusBreakdown = STATUS_LIST.map((status) => {
    const matching = scopedOrders.filter((o) => o.status === status)
    return {
      status,
      count: Math.round(matching.length * (range === '12m' ? 2 : 1)),
      revenue: Math.round(
        matching.reduce((sum, o) => sum + o.total, 0) * rangeMultiplier,
      ),
    }
  })

  const recentOrders = sortedOrders.slice(0, 6).map((order) => ({
    id: order.id,
    code: order.code,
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
    kpis: {
      totalRevenue,
      revenueChangePct: deltas.revenueChangePct,
      totalOrders,
      ordersChangePct: deltas.ordersChangePct,
      activeCustomers,
      customersChangePct: deltas.customersChangePct,
      fulfillmentRate,
      fulfillmentChangePct: deltas.fulfillmentChangePct,
    },
    revenueSeries,
    statusBreakdown,
    recentOrders,
    lowStockProducts,
  })
})

const getReports = http.get('/api/reports', async () => {
  await delay(180)

  const categoryPerformance = CATEGORY_LIST.map((category, idx) => {
    const catProducts = products.filter((p) => p.category === category)
    const units = catProducts.reduce(
      (sum, p, i) => sum + 14 + ((i * 7 + idx * 11 + p.rating * 5) | 0),
      0,
    )
    const avgPrice =
      catProducts.length > 0
        ? catProducts.reduce((sum, p) => sum + p.price, 0) / catProducts.length
        : 0
    // Cap high-ticket audio units so chart bars remain proportional across categories.
    const adjustedUnits =
      category === 'audio' ? Math.round(units * 0.35) : units
    return {
      category,
      revenue: Math.round(adjustedUnits * avgPrice),
      units: adjustedUnits,
      marginPct: CATEGORY_MARGINS[category],
    }
  })

  const tierBreakdown = TIER_LIST.map((tier) => {
    const matching = customers.filter((c) => c.tier === tier)
    return {
      tier,
      count: matching.length,
      totalSpent: matching.reduce((sum, c) => sum + c.totalSpent, 0),
    }
  })

  const validOrders = orders.filter((o) => o.status !== 'cancelled')
  const avgOrderValue =
    validOrders.length > 0
      ? Math.round(
          validOrders.reduce((sum, o) => sum + o.total, 0) / validOrders.length,
        )
      : 0

  const repeatCustomers = customers.filter((c) => c.ordersCount > 1).length
  const repeatCustomerRate =
    customers.length > 0
      ? Number(((repeatCustomers / customers.length) * 100).toFixed(1))
      : 0

  const totalCatRevenue = categoryPerformance.reduce(
    (sum, c) => sum + c.revenue,
    0,
  )
  const grossMarginPct =
    totalCatRevenue > 0
      ? Number(
          (
            categoryPerformance.reduce(
              (sum, c) => sum + c.revenue * c.marginPct,
              0,
            ) / totalCatRevenue
          ).toFixed(1),
        )
      : 0

  const cancelledCount = orders.filter((o) => o.status === 'cancelled').length
  const cancelledRate =
    orders.length > 0
      ? Number(((cancelledCount / orders.length) * 100).toFixed(1))
      : 0

  return HttpResponse.json({
    categoryPerformance,
    tierBreakdown,
    summary: {
      avgOrderValue,
      repeatCustomerRate,
      grossMarginPct,
      cancelledRate,
    },
  })
})

export const dashboardHandlers = [getDashboard, getReports]
