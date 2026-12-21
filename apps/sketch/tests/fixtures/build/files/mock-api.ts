// The fake server: in-memory coupons, filtered, sorted and paged as the API would.
export const wait = (ms = 250) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

export type CouponStatus = 'active' | 'scheduled' | 'expired'

export interface Coupon {
  id: string
  code: string
  title: string
  status: CouponStatus
  discount: number
  createdAt: string
}

const titles = [
  'تخفیف خوش‌آمد',
  'ارسال رایگان',
  'جشنواره پاییز',
  'مشتریان وفادار',
  'خرید دوم',
]
const statuses: CouponStatus[] = ['active', 'scheduled', 'expired']

const coupons: Coupon[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  code: `OFF-${String(1000 + i * 7)}`,
  title: titles[i % titles.length]!,
  status: statuses[i % statuses.length]!,
  discount: 50_000 + (i % 6) * 25_000,
  createdAt: new Date(Date.UTC(2026, 10, 1 + i, 9, 30)).toISOString(),
}))

export async function listCoupons(params: {
  page: number
  pageSize: number
  q?: string
  status?: CouponStatus[]
}) {
  await wait()
  const rows = coupons.filter(
    (coupon) =>
      (!params.q ||
        coupon.code.includes(params.q) ||
        coupon.title.includes(params.q)) &&
      (!params.status?.length || params.status.includes(coupon.status)),
  )
  const start = (params.page - 1) * params.pageSize
  return {
    items: rows.slice(start, start + params.pageSize),
    total: rows.length,
  }
}
