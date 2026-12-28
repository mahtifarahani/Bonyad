import { toPersianDigits } from '@bonyad/ui/lib/persian'

import { seedHistory } from './orderHistory'
import {
  cancelReasons,
  catalog,
  cities,
  customerNames,
  logEvents,
  teamNames,
} from './seeds'

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'
export type PaymentMethod = 'online' | 'card' | 'cash'
export type CustomerTier = 'vip' | 'regular' | 'new'
export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'
export type ProductStatus = 'active' | 'draft' | 'out_of_stock'
export type LogLevel = 'info' | 'warn' | 'error'
export type LogSource = 'orders' | 'auth' | 'payments' | 'inventory' | 'system'

export interface OrderItem {
  productId: string
  name: string
  nameEn: string
  qty: number
  /** The price of one, when the order was placed. */
  price: number
}

/** When an order reached a status. */
export interface OrderEvent {
  status: OrderStatus
  at: string
}

export interface Order {
  id: string
  code: string
  customerId: string
  customer: string
  customerEn: string
  status: OrderStatus
  /** The items plus `shippingFee`: the server computes it (`orderTotal`). */
  total: number
  shippingFee: number
  paymentMethod: PaymentMethod
  address: string
  addressEn: string
  createdAt: string
  items: OrderItem[]
  /** Why the order was cancelled; `''` on other orders. */
  note: string
  noteEn?: string
  /** Every status the order went through, oldest first. */
  history: OrderEvent[]
}

export interface Customer {
  id: string
  name: string
  nameEn: string
  email: string
  phone: string
  city: string
  cityEn: string
  /** An ISO date, or `''` when the customer hasn't said. */
  birthDate: string
  tier: CustomerTier
  active: boolean
  ordersCount: number
  totalSpent: number
  joinedAt: string
  notes: string
  notesEn: string
}

/** A product's tag, in both languages. */
export interface ProductTag {
  fa: string
  en: string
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
  tags: ProductTag[]
  /** The cropped photo as a data URL; a real API returns an address. */
  photo?: string
}

/** A step of the request behind a log entry; times are milliseconds from its start. */
export interface TraceSpan {
  value: string
  label: string
  start: number
  duration: number
  failed?: boolean
  children?: TraceSpan[]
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
  /** The shop's own colour, on its emails to customers. */
  brandColor: string
  notifications: {
    newOrder: boolean
    lowStock: boolean
    dailyDigest: boolean
    errorWebhook: boolean
    digestFrequency: 'realtime' | 'daily' | 'weekly'
    quietHours: boolean
    /** `HH:mm`; the end can be on the next day. */
    quietFrom: string
    quietTo: string
  }
  security: {
    twoFactorRequired: boolean
    sessionTimeoutMinutes: number
    apiKey: string
  }
}

export const orderTotal = (
  items: Pick<OrderItem, 'price' | 'qty'>[],
  shippingFee: number,
) => items.reduce((sum, item) => sum + item.price * item.qty, shippingFee)

export const isEnglishRequest = (request: Request) =>
  request.headers.get('accept-language')?.toLowerCase().startsWith('en') ??
  false

const DAY = 86_400_000

/** Midnight UTC of the day the demo is opened: the data always ends today, so it never looks old. */
export const TODAY = Math.floor(Date.now() / DAY) * DAY

/** An ISO date (yyyy-MM-dd), `days` before today. */
export const daysAgo = (days: number) =>
  new Date(TODAY - days * DAY).toISOString().slice(0, 10)

/** A small seeded generator (mulberry32): the same data on every load, without obvious patterns. */
function createRandom(seed: number) {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
  return {
    /** A whole number from `min` to `max`, both included. */
    int: (min: number, max: number) =>
      min + Math.floor(next() * (max - min + 1)),
    pick: <T>(items: readonly T[]) => items[Math.floor(next() * items.length)],
    chance: (probability: number) => next() < probability,
  }
}

export const products: Product[] = catalog.map((item, i) => {
  const random = createRandom(500 + i)
  const stock =
    i % 9 === 2 ? 0 : i % 7 === 3 ? random.int(2, 8) : random.int(9, 60)
  return {
    ...item,
    id: String(i + 1),
    sku: `SKU-${String(2001 + i)}`,
    stock,
    lowStockThreshold: 8,
    rating: random.int(36, 50) / 10,
    featured: i % 5 === 1,
    status: stock === 0 ? 'out_of_stock' : i % 8 === 7 ? 'draft' : 'active',
    updatedAt: daysAgo((catalog.length - 1 - i) * 3),
  }
})

const ORDER_COUNT = 137
const SHIPPING_FEE = 90_000
const PAYMENT_METHODS: PaymentMethod[] = ['online', 'card', 'cash']

/** Older orders have moved on; the last days are still open. */
function pickStatus(
  daysOld: number,
  random: ReturnType<typeof createRandom>,
): OrderStatus {
  if (random.chance(0.09)) return 'cancelled'
  if (daysOld > 14) return 'shipped'
  if (daysOld > 7) return random.chance(0.6) ? 'shipped' : 'paid'
  return random.chance(0.6) ? 'pending' : 'paid'
}

// `ORD-1000` is the oldest. Orders get more frequent towards today, as in a growing shop.
export const orders: Order[] = Array.from({ length: ORDER_COUNT }, (_, i) => {
  const random = createRandom(9000 + i)
  const remaining = (ORDER_COUNT - 1 - i) / (ORDER_COUNT - 1)
  const daysOld = Math.round(remaining ** 2.4 * 360)
  // A few loyal customers place many of the orders.
  const customerIndex = random.chance(0.35)
    ? random.int(0, 7)
    : random.int(0, customerNames.length - 1)
  const customer = customerNames[customerIndex]
  const city = cities[customerIndex % cities.length]
  const status = pickStatus(daysOld, random)
  const first = random.int(0, products.length - 1)
  const items: OrderItem[] = Array.from(
    { length: random.int(1, 3) },
    (_item, n) => {
      const product = products[(first + n * 5) % products.length]
      return {
        productId: product.id,
        name: product.name,
        nameEn: product.nameEn,
        qty: product.price > 2_000_000 ? 1 : random.int(1, 3),
        price: product.price,
      }
    },
  )
  const reason = random.pick(cancelReasons)
  const plate = random.int(4, 180)
  // An ISO date (yyyy-MM-dd): the order form edits it with DatePicker.
  const createdAt = daysAgo(daysOld)
  return {
    id: String(i + 1),
    code: `ORD-${String(1000 + i)}`,
    customer: customer.fa,
    customerEn: customer.en,
    customerId: String(customerIndex + 1),
    status,
    total: orderTotal(items, SHIPPING_FEE),
    shippingFee: SHIPPING_FEE,
    paymentMethod: random.pick(PAYMENT_METHODS),
    address: `${city.fa}، ${city.streetFa}، پلاک ${toPersianDigits(String(plate))}`,
    addressEn: `${plate} ${city.streetEn}, ${city.en}`,
    createdAt,
    items,
    note: status === 'cancelled' ? reason.fa : '',
    noteEn: status === 'cancelled' ? reason.en : '',
    history: seedHistory(i + 1, { status, createdAt }),
  }
})

export const customers: Customer[] = customerNames.map((name, i) => {
  const random = createRandom(300 + i)
  const id = String(i + 1)
  const city = cities[i % cities.length]
  const own = orders.filter((o) => o.customerId === id)
  const paid = own.filter((o) => o.status !== 'cancelled')
  const totalSpent = paid.reduce((sum, o) => sum + o.total, 0)
  const tier: CustomerTier =
    totalSpent > 15_000_000 ? 'vip' : own.length > 1 ? 'regular' : 'new'
  const birth = createRandom(800 + i)
  const birthDate = birth.chance(0.7)
    ? daysAgo(birth.int(20 * 365, 60 * 365))
    : ''
  const oldestOrder = own[0]?.createdAt ?? daysAgo(random.int(1, 40))
  return {
    id,
    name: name.fa,
    nameEn: name.en,
    email: `${name.en.toLowerCase().replaceAll(' ', '.')}@example.com`,
    phone: `+98 912 ${String(random.int(100, 999))} ${String(random.int(1000, 9999))}`,
    city: city.fa,
    cityEn: city.en,
    birthDate,
    tier,
    active: own.length > 0,
    ordersCount: own.length,
    totalSpent,
    // Everyone joined some days before their first order.
    joinedAt: new Date(Date.parse(oldestOrder) - random.int(0, 20) * DAY)
      .toISOString()
      .slice(0, 10),
    notes:
      tier === 'vip'
        ? 'مشتری ویژه؛ سفارش‌ها با اولویت ارسال می‌شوند.'
        : tier === 'new'
          ? 'مشتری تازه؛ هنوز ترجیح مشخصی ثبت نشده است.'
          : 'معمولاً عصرها برای تحویل در دسترس است.',
    notesEn:
      tier === 'vip'
        ? 'VIP customer: orders ship with priority.'
        : tier === 'new'
          ? 'New customer: no preferences recorded yet.'
          : 'Usually available for delivery in the evening.',
  }
})

const LOG_COUNT = 250
const logRandom = createRandom(70)

export const logs: LogEntry[] = Array.from({ length: LOG_COUNT }, (_, i) => {
  const event = logRandom.pick(logEvents)
  const actor = logRandom.pick(teamNames)
  const code = orders[ORDER_COUNT - 1 - Math.min(ORDER_COUNT - 1, i >> 1)].code
  return {
    id: LOG_COUNT - i,
    level: event.level,
    source: event.source,
    message: event.fa.replace('{n}', code).replace('{who}', actor.fa),
    messageEn: event.en.replace('{n}', code).replace('{who}', actor.en),
    actor: actor.fa,
    actorEn: actor.en,
    // Newest first, about every 47 minutes.
    createdAt: new Date(Date.now() - (i * 47 + 3) * 60_000).toISOString(),
  }
})

export const storeSettings: StoreSettings = {
  storeNameFa: 'فروشگاه بنیاد',
  storeNameEn: 'Bonyad Store',
  supportEmail: 'support@bonyad.example',
  currency: 'toman',
  taxRate: 9,
  logoName: 'bonyad-logo.svg',
  brandColor: '#2563eb',
  notifications: {
    newOrder: true,
    lowStock: true,
    dailyDigest: true,
    errorWebhook: false,
    digestFrequency: 'daily',
    quietHours: true,
    quietFrom: '22:00',
    quietTo: '07:30',
  },
  security: {
    twoFactorRequired: true,
    sessionTimeoutMinutes: 60,
    apiKey: 'demo_key_not_a_secret_0001',
  },
}
