import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { delay, http, HttpResponse } from 'msw'

import {
  daysAgo,
  isEnglishRequest,
  type ProductCategory,
  products,
} from '../db'

export type DiscountType = 'percent' | 'fixed'
export type DiscountStatus = 'active' | 'scheduled' | 'ended' | 'off'

export interface Discount {
  id: string
  code: string
  titleFa: string
  titleEn: string
  type: DiscountType
  value: number
  startsAt: string
  endsAt: string
  categories: ProductCategory[]
  productId?: string
  productName?: string
  productNameEn?: string
  usageLimit: number | null
  usedCount: number
  onePerCustomer: boolean
  enabled: boolean
  status: DiscountStatus
  descriptionFa: string
  descriptionEn: string
}

interface DiscountInput {
  code: string
  title: string
  type: DiscountType
  value: number
  startsAt: string
  endsAt: string
  categories: ProductCategory[]
  productId?: string
  usageLimit: number | null
  onePerCustomer: boolean
  enabled: boolean
  description: string
}

function computeStatus(d: {
  enabled: boolean
  startsAt: string
  endsAt: string
}): DiscountStatus {
  const today = daysAgo(0)
  if (d.endsAt < today) return 'ended'
  if (!d.enabled) return 'off'
  if (d.startsAt > today) return 'scheduled'
  return 'active'
}

const seedDiscounts: Omit<Discount, 'status'>[] = [
  {
    id: 'dsc-1',
    code: 'YALDA25',
    titleFa: 'تخفیف ویژهٔ شب یلدا',
    titleEn: 'Yalda Night Special',
    type: 'percent',
    value: 25,
    startsAt: daysAgo(12),
    endsAt: daysAgo(-10),
    categories: ['books', 'stationery'],
    usageLimit: 200,
    usedCount: 146,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'قابل استفاده برای تمام کتاب‌ها و لوازم تحریر در سبد خرید.',
    descriptionEn: 'Valid across all books and stationery items in the cart.',
  },
  {
    id: 'dsc-2',
    code: 'AUDIO500',
    titleFa: 'پیشنهاد تجهیزات صوتی',
    titleEn: 'Audio Gear Offer',
    type: 'fixed',
    value: 500_000,
    startsAt: daysAgo(5),
    endsAt: daysAgo(-20),
    categories: ['audio'],
    productId: products[1]?.id,
    productName: products[1]?.name,
    productNameEn: products[1]?.nameEn,
    usageLimit: 80,
    usedCount: 54,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'کسر پانصد هزار تومان برای خرید هدفون و تجهیزات استودیویی.',
    descriptionEn: '500,000 Toman off studio headphones and audio equipment.',
  },
  {
    id: 'dsc-3',
    code: 'WELCOME15',
    titleFa: 'خوش‌آمدگویی سفارش اول',
    titleEn: 'First Order Welcome',
    type: 'percent',
    value: 15,
    startsAt: daysAgo(45),
    endsAt: daysAgo(-60),
    categories: [],
    usageLimit: 500,
    usedCount: 312,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'تخفیف ثابت برای اولین خرید مشتریان تازه.',
    descriptionEn: 'Standing discount for first-time shoppers.',
  },
  {
    id: 'dsc-4',
    code: 'NOWRUZ30',
    titleFa: 'کمپین پیش‌فروش نوروز',
    titleEn: 'Nowruz Early Access',
    type: 'percent',
    value: 30,
    startsAt: daysAgo(-8),
    endsAt: daysAgo(-35),
    categories: ['books', 'accessories'],
    usageLimit: 300,
    usedCount: 0,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'کمپین زمان‌بندی‌شده برای آغاز فصل بهار.',
    descriptionEn: 'Scheduled campaign for the upcoming spring sale.',
  },
  {
    id: 'dsc-5',
    code: 'STUDIO1M',
    titleFa: 'تخفیف کارت صدا و میکروفون',
    titleEn: 'Creator Audio Bundle',
    type: 'fixed',
    value: 1_000_000,
    startsAt: daysAgo(3),
    endsAt: daysAgo(-14),
    categories: ['audio'],
    usageLimit: 40,
    usedCount: 11,
    onePerCustomer: false,
    enabled: false,
    descriptionFa: 'موقتاً متوقف شده تا موجودی کارت صدا شارژ شود.',
    descriptionEn:
      'Paused temporarily while portable audio interfaces restock.',
  },
  {
    id: 'dsc-6',
    code: 'BOOKS20',
    titleFa: 'هفتهٔ کتاب و مطالعه',
    titleEn: 'Book Lovers Week',
    type: 'percent',
    value: 20,
    startsAt: daysAgo(40),
    endsAt: daysAgo(6),
    categories: ['books'],
    usageLimit: 150,
    usedCount: 148,
    onePerCustomer: false,
    enabled: true,
    descriptionFa: 'کمپین هفتهٔ کتاب با استقبال ۹۸ درصدی به پایان رسید.',
    descriptionEn: 'Book Week campaign finished with 98% redemption.',
  },
  {
    id: 'dsc-7',
    code: 'VIP400',
    titleFa: 'قدردانی از مشتریان ویژه',
    titleEn: 'VIP Loyalty Reward',
    type: 'fixed',
    value: 400_000,
    startsAt: daysAgo(20),
    endsAt: daysAgo(-25),
    categories: [],
    usageLimit: null,
    usedCount: 63,
    onePerCustomer: false,
    enabled: true,
    descriptionFa: 'هدیهٔ بدون سقف استفاده برای اعضای باشگاه مشتریان ویژه.',
    descriptionEn: 'Unlimited-use perk for VIP tier members.',
  },
  {
    id: 'dsc-8',
    code: 'DESK12',
    titleFa: 'چیدمان میز کار',
    titleEn: 'Workspace Refresh',
    type: 'percent',
    value: 12,
    startsAt: daysAgo(15),
    endsAt: daysAgo(-5),
    categories: ['accessories', 'stationery'],
    usageLimit: 120,
    usedCount: 89,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'مناسب چراغ مطالعه، پد میز و لوازم تحریر.',
    descriptionEn: 'Applies to desk lamps, leather mats, and stationery.',
  },
  {
    id: 'dsc-9',
    code: 'FLASH35',
    titleFa: 'حراج شگفت‌انگیز آخر هفته',
    titleEn: 'Weekend Flash Sale',
    type: 'percent',
    value: 35,
    startsAt: daysAgo(-3),
    endsAt: daysAgo(-6),
    categories: ['accessories'],
    usageLimit: 100,
    usedCount: 0,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'فقط برای ۷۲ ساعت در پایان هفته فعال می‌شود.',
    descriptionEn: 'Active for 72 hours over the upcoming weekend.',
  },
  {
    id: 'dsc-10',
    code: 'AUTUMN200',
    titleFa: 'جشنوارهٔ پاییزی',
    titleEn: 'Autumn Festival',
    type: 'fixed',
    value: 200_000,
    startsAt: daysAgo(75),
    endsAt: daysAgo(30),
    categories: ['books', 'accessories', 'stationery'],
    usageLimit: 250,
    usedCount: 219,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'کمپین پاییزی پایان‌یافته.',
    descriptionEn: 'Completed autumn seasonal promotion.',
  },
  {
    id: 'dsc-11',
    code: 'COFFEE10',
    titleFa: 'کد اختصاصی ماگ و بطری',
    titleEn: 'Drinkware Promo',
    type: 'percent',
    value: 10,
    startsAt: daysAgo(8),
    endsAt: daysAgo(-18),
    categories: ['accessories'],
    productId: products[2]?.id,
    productName: products[2]?.name,
    productNameEn: products[2]?.nameEn,
    usageLimit: 90,
    usedCount: 27,
    onePerCustomer: false,
    enabled: false,
    descriptionFa: 'در انتظار تأیید تیم بازاریابی برای فعال‌سازی.',
    descriptionEn: 'Waiting on marketing sign-off before turning back on.',
  },
  {
    id: 'dsc-12',
    code: 'PLANNER250',
    titleFa: 'شروع سال کاری با پلنر',
    titleEn: 'Planner Kickoff',
    type: 'fixed',
    value: 250_000,
    startsAt: daysAgo(18),
    endsAt: daysAgo(-12),
    categories: ['stationery'],
    usageLimit: 160,
    usedCount: 104,
    onePerCustomer: true,
    enabled: true,
    descriptionFa: 'تخفیف خرید دفترچه، پلنر و تقویم جلالی.',
    descriptionEn: 'Discount on notebooks, planners, and Jalali calendars.',
  },
]

const discounts: Discount[] = seedDiscounts.map((item) => ({
  ...item,
  status: computeStatus(item),
}))

let nextId = discounts.length + 1

const codeTaken = (code: string, exceptId?: string) =>
  discounts.some(
    (d) =>
      d.code.toLowerCase() === code.trim().toLowerCase() && d.id !== exceptId,
  )

const codeTakenResponse = (request: Request) => {
  const en = isEnglishRequest(request)
  return HttpResponse.json(
    {
      message: en ? 'Validation failed.' : 'اطلاعات نامعتبر است.',
      errors: {
        code: en
          ? 'This discount code already exists.'
          : 'این کد تخفیف قبلاً ثبت شده است.',
      },
    },
    { status: 422 },
  )
}

const notFound = (request: Request) =>
  HttpResponse.json(
    {
      message: isEnglishRequest(request)
        ? 'Discount not found.'
        : 'کد تخفیف پیدا نشد.',
    },
    { status: 404 },
  )

const list = http.get('/api/discounts', async ({ request }) => {
  await delay(180)
  const params = new URL(request.url).searchParams
  const page = Number(params.get('page') ?? 1)
  const size = Number(params.get('size') ?? 10)
  const statuses = params.get('status')?.split(',').filter(Boolean) ?? []
  const type = params.get('type')
  const q = normalizeSearchText(params.get('q') ?? '')
  const [field, dir] = (params.get('sort') ?? 'endsAt.desc').split('.') as [
    'code' | 'value' | 'usedCount' | 'endsAt',
    'asc' | 'desc',
  ]

  const rows = discounts
    .filter((d) => statuses.length === 0 || statuses.includes(d.status))
    .filter((d) => !type || d.type === type)
    .filter(
      (d) =>
        !q ||
        normalizeSearchText(d.code).includes(q) ||
        normalizeSearchText(d.titleFa).includes(q) ||
        normalizeSearchText(d.titleEn).includes(q),
    )
    .toSorted(
      (a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1),
    )

  return HttpResponse.json({
    items: rows.slice((page - 1) * size, page * size),
    total: rows.length,
  })
})

const searchProducts = http.get(
  '/api/discounts/products',
  async ({ request }) => {
    await delay(120)
    const q = normalizeSearchText(
      new URL(request.url).searchParams.get('q') ?? '',
    )
    const matched = products
      .filter(
        (p) =>
          !q ||
          normalizeSearchText(p.name).includes(q) ||
          normalizeSearchText(p.nameEn).includes(q) ||
          normalizeSearchText(p.sku).includes(q),
      )
      .slice(0, 12)
      .map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        nameEn: p.nameEn,
      }))
    return HttpResponse.json(matched)
  },
)

const get = http.get('/api/discounts/:id', async ({ params, request }) => {
  await delay(120)
  const found = discounts.find((d) => d.id === params.id)
  return found ? HttpResponse.json(found) : notFound(request)
})

const create = http.post('/api/discounts', async ({ request }) => {
  await delay(180)
  const input = (await request.json()) as DiscountInput
  if (codeTaken(input.code)) return codeTakenResponse(request)
  const product = input.productId
    ? products.find((p) => p.id === input.productId)
    : undefined
  const record: Discount = {
    id: `dsc-${nextId++}`,
    code: input.code.trim().toUpperCase(),
    titleFa: input.title.trim(),
    titleEn: input.title.trim(),
    type: input.type,
    value: input.value,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    categories: input.categories,
    productId: product?.id,
    productName: product?.name,
    productNameEn: product?.nameEn,
    usageLimit: input.usageLimit,
    usedCount: 0,
    onePerCustomer: input.onePerCustomer,
    enabled: input.enabled,
    status: computeStatus(input),
    descriptionFa: input.description.trim(),
    descriptionEn: input.description.trim(),
  }
  discounts.unshift(record)
  return HttpResponse.json(record, { status: 201 })
})

const update = http.put('/api/discounts/:id', async ({ params, request }) => {
  await delay(180)
  const id = String(params.id)
  const index = discounts.findIndex((d) => d.id === id)
  if (index === -1) return notFound(request)
  const input = (await request.json()) as DiscountInput
  if (codeTaken(input.code, id)) return codeTakenResponse(request)

  const prev = discounts[index]
  const product = input.productId
    ? products.find((p) => p.id === input.productId)
    : undefined
  const en = isEnglishRequest(request)
  const updated: Discount = {
    ...prev,
    code: input.code.trim().toUpperCase(),
    titleFa: en ? prev.titleFa : input.title.trim(),
    titleEn: en ? input.title.trim() : prev.titleEn,
    type: input.type,
    value: input.value,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    categories: input.categories,
    productId: product?.id,
    productName: product?.name,
    productNameEn: product?.nameEn,
    usageLimit: input.usageLimit,
    onePerCustomer: input.onePerCustomer,
    enabled: input.enabled,
    status: computeStatus(input),
    descriptionFa: en ? prev.descriptionFa : input.description.trim(),
    descriptionEn: en ? input.description.trim() : prev.descriptionEn,
  }
  discounts[index] = updated
  return HttpResponse.json(updated)
})

const toggle = http.patch(
  '/api/discounts/:id/toggle',
  async ({ params, request }) => {
    await delay(150)
    const index = discounts.findIndex((d) => d.id === params.id)
    if (index === -1) return notFound(request)
    const { enabled } = (await request.json()) as { enabled: boolean }
    const next = {
      ...discounts[index],
      enabled,
    }
    next.status = computeStatus(next)
    discounts[index] = next
    return HttpResponse.json(next)
  },
)

const remove = http.delete(
  '/api/discounts/:id',
  async ({ params, request }) => {
    await delay(160)
    const index = discounts.findIndex((d) => d.id === params.id)
    if (index === -1) return notFound(request)
    discounts.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  },
)

export const discountHandlers = [
  list,
  searchProducts,
  get,
  create,
  update,
  toggle,
  remove,
]
