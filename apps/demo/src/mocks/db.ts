import { toPersianDigits } from '@bonyad/ui/lib/persian'

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'
export type CustomerTier = 'vip' | 'regular' | 'new'
export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'
export type ProductStatus = 'active' | 'draft' | 'out_of_stock'
export type LogLevel = 'info' | 'warn' | 'error'
export type LogSource = 'orders' | 'auth' | 'payments' | 'inventory' | 'system'

export interface OrderItem {
  name: string
  nameEn?: string
  qty: number
}

export interface Order {
  id: string
  code: string
  customer: string
  customerEn?: string
  customerId?: string
  status: OrderStatus
  total: number
  createdAt: string
  items: OrderItem[]
  /** Why the order was cancelled; `''` on other orders. */
  note: string
  noteEn?: string
}

export interface Customer {
  id: string
  name: string
  nameEn: string
  email: string
  phone: string
  city: string
  cityEn: string
  tier: CustomerTier
  active: boolean
  ordersCount: number
  totalSpent: number
  joinedAt: string
  notes: string
  notesEn: string
}

export interface Product {
  id: string
  sku: string
  name: string
  nameEn: string
  category: ProductCategory
  price: number
  stock: number
  lowStockThreshold: number
  rating: number
  featured: boolean
  status: ProductStatus
  updatedAt: string
  description: string
  descriptionEn: string
}

export interface LogEntry {
  id: number
  level: LogLevel
  source: LogSource
  message: string
  messageEn: string
  actor: string
  actorEn: string
  createdAt: string
}

export interface StoreSettings {
  storeNameFa: string
  storeNameEn: string
  supportEmail: string
  currency: 'toman' | 'rial' | 'usd'
  taxRate: number
  logoName: string
  notifications: {
    newOrder: boolean
    lowStock: boolean
    dailyDigest: boolean
    errorWebhook: boolean
    digestFrequency: 'realtime' | 'daily' | 'weekly'
  }
  security: {
    twoFactorRequired: boolean
    sessionTimeoutMinutes: number
    apiKey: string
  }
}

export const isEnglishRequest = (request: Request) =>
  request.headers.get('accept-language')?.toLowerCase().startsWith('en') ??
  false

const statuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled']
const customerPairs = [
  { fa: 'علی رضایی', en: 'Ali Rezaei' },
  { fa: 'مریم احمدی', en: 'Maryam Ahmadi' },
  { fa: 'رضا کریمی', en: 'Reza Karimi' },
  { fa: 'سارا محمدی', en: 'Sara Mohammadi' },
  { fa: 'حسین نوری', en: 'Hossein Nouri' },
] as const

const extraCustomerPairs = [
  { fa: 'نگار حسینی', en: 'Negar Hosseini' },
  { fa: 'امیرحسین مرادی', en: 'Amirhossein Moradi' },
  { fa: 'فاطمه صادقی', en: 'Fatemeh Sadeghi' },
  { fa: 'پویا جعفری', en: 'Pouya Jafari' },
  { fa: 'زهرا موسوی', en: 'Zahra Mousavi' },
  { fa: 'کیانوش باقری', en: 'Kianoosh Bagheri' },
  { fa: 'الهام شریفی', en: 'Elham Sharifi' },
  { fa: 'سهراب طاهری', en: 'Sohrab Taheri' },
  { fa: 'مینا قاسمی', en: 'Mina Ghasemi' },
  { fa: 'فرهاد امینی', en: 'Farhad Amini' },
] as const

const cityPairs = [
  { fa: 'تهران', en: 'Tehran' },
  { fa: 'اصفهان', en: 'Isfahan' },
  { fa: 'شیراز', en: 'Shiraz' },
  { fa: 'مشهد', en: 'Mashhad' },
  { fa: 'تبریز', en: 'Tabriz' },
  { fa: 'کرج', en: 'Karaj' },
] as const

const productPairs = [
  { fa: 'کتاب', en: 'Design Systems Book' },
  { fa: 'هدفون', en: 'Studio Headphones' },
  { fa: 'ماگ', en: 'Ceramic Mug' },
  { fa: 'دفترچه', en: 'Dotted Notebook' },
] as const

const levels: LogLevel[] = ['info', 'warn', 'error']
const logSources: LogSource[] = [
  'orders',
  'payments',
  'inventory',
  'auth',
  'system',
]

const DAY = 86_400_000
const BASE = Date.UTC(2026, 0, 1)

// Deterministic fixtures so pages and tests see the same data every run.
export const orders: Order[] = Array.from({ length: 137 }, (_, i) => {
  const customer = customerPairs[i % customerPairs.length]
  const product = productPairs[i % productPairs.length]
  const status = statuses[i % statuses.length]
  return {
    id: String(i + 1),
    code: `ORD-${String(1000 + i)}`,
    customer: customer.fa,
    customerEn: customer.en,
    customerId: String((i % customerPairs.length) + 1),
    status,
    total: ((i * 7919) % 50) * 100_000 + 50_000,
    // An ISO date (yyyy-MM-dd): the order form edits it with DatePicker.
    createdAt: new Date(BASE + i * DAY).toISOString().slice(0, 10),
    items: [
      {
        name: product.fa,
        nameEn: product.en,
        qty: (i % 3) + 1,
      },
    ],
    note: status === 'cancelled' ? 'مشتری انصراف داد.' : '',
    noteEn: status === 'cancelled' ? 'Cancelled by customer.' : '',
  }
})

const allCustomerPairs = [...customerPairs, ...extraCustomerPairs]
const tiers: CustomerTier[] = ['vip', 'regular', 'new']

export const customers: Customer[] = Array.from({ length: 48 }, (_, i) => {
  const pair = allCustomerPairs[i % allCustomerPairs.length]
  const suffix =
    i >= allCustomerPairs.length
      ? ` ${Math.floor(i / allCustomerPairs.length) + 1}`
      : ''
  const city = cityPairs[i % cityPairs.length]
  const tier = tiers[i % tiers.length]
  const matchingOrders = orders.filter((o) => o.customerId === String(i + 1))
  const ordersCount =
    matchingOrders.length > 0 ? matchingOrders.length : ((i * 5) % 18) + 1
  const totalSpent =
    matchingOrders.length > 0
      ? matchingOrders.reduce((sum, o) => sum + o.total, 0)
      : ordersCount * (250_000 + ((i * 137) % 12) * 100_000)
  const slug = pair.en.toLowerCase().replace(/\s+/g, '.')
  return {
    id: String(i + 1),
    name: `${pair.fa}${toPersianDigits(suffix)}`,
    nameEn: `${pair.en}${suffix}`,
    email: `${slug}${i + 1}@example.com`,
    phone: `+98 912 ${String(100 + ((i * 37) % 900))} ${String(1000 + ((i * 193) % 9000))}`,
    city: city.fa,
    cityEn: city.en,
    tier,
    active: i % 6 !== 5,
    ordersCount,
    totalSpent,
    joinedAt: new Date(BASE - (48 - i) * 7 * DAY).toISOString().slice(0, 10),
    notes:
      tier === 'vip'
        ? 'مشتری ویژه با اولویت ارسال سریع.'
        : 'مشتری فعال پنل فروشگاه.',
    notesEn:
      tier === 'vip'
        ? 'Priority fulfillment VIP customer.'
        : 'Active storefront customer.',
  }
})

const catalogSeeds: Array<{
  name: string
  nameEn: string
  category: ProductCategory
  price: number
  description: string
  descriptionEn: string
}> = [
  {
    name: 'کتاب سیستم‌های طراحی مدرن',
    nameEn: 'Modern Design Systems Book',
    category: 'books',
    price: 420_000,
    description: 'راهنمای جامع طراحی کامپوننت‌ها و توکن‌های رنگی.',
    descriptionEn: 'Comprehensive guide to component architecture and tokens.',
  },
  {
    name: 'هدفون استودیویی بی‌سیم پرو',
    nameEn: 'Pro Wireless Studio Headphones',
    category: 'audio',
    price: 4_850_000,
    description: 'حذف نویز فعال با شارژدهی ۴۰ ساعته.',
    descriptionEn: 'Active noise cancellation with 40-hour battery life.',
  },
  {
    name: 'ماگ سرامیکی دست‌ساز',
    nameEn: 'Handcrafted Ceramic Mug',
    category: 'accessories',
    price: 290_000,
    description: 'لعاب مات مقاوم با طراحی مینیمال.',
    descriptionEn: 'Durable matte glaze with minimal ergonomic form.',
  },
  {
    name: 'دفترچه نقطه‌ای چرمی A5',
    nameEn: 'A5 Dotted Leather Notebook',
    category: 'stationery',
    price: 240_000,
    description: 'کاغذ ۱۲۰ گرم مناسب طراحی رابط کاربری و یادداشت.',
    descriptionEn: '120gsm fountain-pen friendly dotted grid paper.',
  },
  {
    name: 'کتاب معماری فرانت‌اند در مقیاس بزرگ',
    nameEn: 'Frontend Architecture at Scale',
    category: 'books',
    price: 510_000,
    description: 'الگوهای مهندسی، تست و بهینه‌سازی اپلیکیشن‌های React.',
    descriptionEn: 'Patterns for scalable, testable React applications.',
  },
  {
    name: 'میکروفون پادکست USB-C',
    nameEn: 'USB-C Broadcast Microphone',
    category: 'audio',
    price: 3_600_000,
    description: 'ضبط شفاف صدا با فیلتر پاپ داخلی.',
    descriptionEn: 'Crisp studio vocal capture with built-in pop filter.',
  },
  {
    name: 'پایه لپ‌تاپ آلومینیومی',
    nameEn: 'Aluminum Laptop Stand',
    category: 'accessories',
    price: 1_250_000,
    description: 'زاویه ارگونومیک با خنک‌کنندگی طبیعی.',
    descriptionEn: 'Ergonomic elevation with passive thermal airflow.',
  },
  {
    name: 'ست روان نویس فنی ۰.۵',
    nameEn: 'Technical Fineliner Set 0.5mm',
    category: 'stationery',
    price: 380_000,
    description: 'جوهر ضدآب و سریع‌خشک در ۴ رنگ اصلی.',
    descriptionEn: 'Waterproof archival ink set in 4 studio colors.',
  },
  {
    name: 'اسپیکر رومیزی مینیمال',
    nameEn: 'Minimal Desktop Speaker',
    category: 'audio',
    price: 2_900_000,
    description: 'صدای استریو متعادل با بدنه چوبی.',
    descriptionEn: 'Balanced stereo acoustic profile in walnut enclosure.',
  },
  {
    name: 'پد میز چرمی ضدلغزش',
    nameEn: 'Non-Slip Leather Desk Mat',
    category: 'accessories',
    price: 680_000,
    description: 'ابعاد بزرگ مناسب کیبورد و ماوس.',
    descriptionEn: 'Oversized workspace surface for keyboard and mouse.',
  },
  {
    name: 'کتاب تایپوگرافی فارسی و لاتین',
    nameEn: 'Bilingual Typography Handbook',
    category: 'books',
    price: 460_000,
    description: 'اصول ترکیب فونت فارسی و انگلیسی در وب.',
    descriptionEn: 'Harmonizing Persian and Latin scripts on the web.',
  },
  {
    name: 'تقویم رومیزی جلالی ۱۴۰۵',
    nameEn: '2026 Dual Jalali Desk Calendar',
    category: 'stationery',
    price: 195_000,
    description: 'تقویم دو‌زبانه با پایه چوبی.',
    descriptionEn: 'Bilingual Jalali & Gregorian calendar with oak stand.',
  },
]

export const products: Product[] = Array.from({ length: 36 }, (_, i) => {
  const seed = catalogSeeds[i % catalogSeeds.length]
  const edition = Math.floor(i / catalogSeeds.length)
  const stock = i % 9 === 0 ? 0 : ((i * 7) % 45) + 2
  const status: ProductStatus =
    stock === 0 ? 'out_of_stock' : i % 8 === 7 ? 'draft' : 'active'
  return {
    id: String(i + 1),
    sku: `SKU-${String(2001 + i)}`,
    name:
      edition === 0
        ? seed.name
        : `${seed.name} — نسخه ${toPersianDigits(edition + 1)}`,
    nameEn: edition === 0 ? seed.nameEn : `${seed.nameEn} v${edition + 1}`,
    category: seed.category,
    price: seed.price + edition * 75_000,
    stock,
    lowStockThreshold: 8,
    rating: Number((3.8 + ((i * 3) % 13) * 0.1).toFixed(1)),
    featured: i % 4 === 0,
    status,
    updatedAt: new Date(BASE + i * 2 * DAY).toISOString().slice(0, 10),
    description: seed.description,
    descriptionEn: seed.descriptionEn,
  }
})

export const logs: LogEntry[] = Array.from({ length: 250 }, (_, i) => {
  const id = 250 - i
  const actor = customerPairs[i % customerPairs.length]
  return {
    id,
    level: levels[i % levels.length],
    source: logSources[i % logSources.length],
    message: `رویداد شماره ${id}`,
    messageEn: `System event #${id}`,
    actor: actor.fa,
    actorEn: actor.en,
    createdAt: new Date(BASE - i * 3_600_000).toISOString(),
  }
})

export const storeSettings: StoreSettings = {
  storeNameFa: 'فروشگاه روند',
  storeNameEn: 'Ravand Commerce',
  supportEmail: 'support@ravand.shop',
  currency: 'toman',
  taxRate: 9,
  logoName: 'ravand-logo.svg',
  notifications: {
    newOrder: true,
    lowStock: true,
    dailyDigest: true,
    errorWebhook: false,
    digestFrequency: 'daily',
  },
  security: {
    twoFactorRequired: true,
    sessionTimeoutMinutes: 60,
    apiKey: 'rvd_live_98a7f1c2e4b04f3d91a8c7e2',
  },
}
