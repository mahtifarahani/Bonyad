import { delay, http, HttpResponse } from 'msw'

import { isEnglishRequest, orders, type OrderStatus, products } from '../db'

export type NotificationKind = 'order' | 'return' | 'product'
export type NotificationDayGroup = 'today' | 'yesterday' | 'earlier'

export interface NotificationItem {
  id: string
  kind: NotificationKind
  titleFa: string
  titleEn: string
  bodyFa: string
  bodyEn: string
  createdAt: string
  group: NotificationDayGroup
  read: boolean
  target:
    | { type: 'order'; id: string }
    | { type: 'return'; id: string }
    | { type: 'product'; query: string }
}

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000

const latestOrder = orders.at(-1) ?? orders[0]
/** The newest order in this state that is at least this old, so a notice never predates its order. */
const orderBefore = (status: OrderStatus, days: number) =>
  orders.findLast(
    (o) =>
      o.status === status && Date.parse(o.createdAt) <= Date.now() - days * DAY,
  ) ?? orders[0]
const secondOrder = orderBefore('paid', 2)
const thirdOrder = orderBefore('shipped', 6)
const lowStockProduct =
  products.find((p) => p.stock > 0 && p.stock <= p.lowStockThreshold) ??
  products[2]
const outOfStockProduct = products.find((p) => p.stock === 0) ?? products[3]

const SEEDS: Omit<NotificationItem, 'group'>[] = [
  {
    id: 'ntf-1',
    kind: 'return',
    titleFa: 'درخواست مرجوعی جدید در صف بررسی',
    titleEn: 'New return request waiting in queue',
    bodyFa: 'درخواست RET-401 بیش از سه روز در انتظار تصمیم شماست.',
    bodyEn: 'Return RET-401 has been waiting over 3 days for your review.',
    createdAt: new Date(Date.now() - 18 * MINUTE).toISOString(),
    read: false,
    target: { type: 'return', id: 'ret-1' },
  },
  {
    id: 'ntf-2',
    kind: 'order',
    titleFa: `سفارش تازهٔ ${latestOrder.code} ثبت شد`,
    titleEn: `New order ${latestOrder.code} placed`,
    bodyFa: `${latestOrder.customer} یک سفارش جدید ثبت کرد و آمادهٔ پردازش است.`,
    bodyEn: `${latestOrder.customerEn} placed a new order ready for fulfilment.`,
    createdAt: new Date(Date.now() - 2 * HOUR).toISOString(),
    read: false,
    target: { type: 'order', id: latestOrder.id },
  },
  {
    id: 'ntf-3',
    kind: 'product',
    titleFa: 'هشدار موجودی کم انبار',
    titleEn: 'Low stock alert',
    bodyFa: `موجودی «${lowStockProduct.name}» به زیر آستانهٔ هشدار رسید.`,
    bodyEn: `Stock for “${lowStockProduct.nameEn}” dropped below its alert threshold.`,
    createdAt: new Date(Date.now() - 4 * HOUR).toISOString(),
    read: false,
    target: { type: 'product', query: lowStockProduct.sku },
  },
  {
    id: 'ntf-4',
    kind: 'return',
    titleFa: 'پیوست تصویر برای مرجوعی RET-402',
    titleEn: 'Customer attached photos to RET-402',
    bodyFa: 'مشتری دو تصویر جدید از برچسب و بسته‌بندی مرسوله بارگذاری کرد.',
    bodyEn: 'Two new photos of the sealed parcel and SKU label were added.',
    createdAt: new Date(Date.now() - DAY - 2 * HOUR).toISOString(),
    read: false,
    target: { type: 'return', id: 'ret-2' },
  },
  {
    id: 'ntf-5',
    kind: 'order',
    titleFa: `پرداخت سفارش ${secondOrder.code} تأیید شد`,
    titleEn: `Payment confirmed for ${secondOrder.code}`,
    bodyFa: 'تراکنش آنلاین با موفقیت نشست و آمادهٔ بسته‌بندی است.',
    bodyEn: 'Online payment settled and the order is ready for packing.',
    createdAt: new Date(Date.now() - DAY - 6 * HOUR).toISOString(),
    read: true,
    target: { type: 'order', id: secondOrder.id },
  },
  {
    id: 'ntf-6',
    kind: 'product',
    titleFa: 'اتمام موجودی محصول',
    titleEn: 'Product out of stock',
    bodyFa: `کالای «${outOfStockProduct.name}» در انبار ناموجود شد.`,
    bodyEn: `“${outOfStockProduct.nameEn}” is now out of stock.`,
    createdAt: new Date(Date.now() - 3 * DAY).toISOString(),
    read: true,
    target: { type: 'product', query: outOfStockProduct.sku },
  },
  {
    id: 'ntf-7',
    kind: 'order',
    titleFa: `سفارش ${thirdOrder.code} تحویل پست شد`,
    titleEn: `Order ${thirdOrder.code} handed to courier`,
    bodyFa: 'کد رهگیری پستی برای مشتری پیامک شد.',
    bodyEn: 'Courier tracking code was sent to the customer.',
    createdAt: new Date(Date.now() - 5 * DAY).toISOString(),
    read: true,
    target: { type: 'order', id: thirdOrder.id },
  },
]

/** By the visitor's own calendar day, not by hours: at 1 a.m. «two hours ago» was yesterday. */
function dayGroup(iso: string): NotificationDayGroup {
  const midnight = new Date().setHours(0, 0, 0, 0)
  const at = Date.parse(iso)
  if (at >= midnight) return 'today'
  return at >= midnight - DAY ? 'yesterday' : 'earlier'
}

const notifications: NotificationItem[] = SEEDS.map((item) => ({
  ...item,
  group: dayGroup(item.createdAt),
}))

const list = http.get('/api/notifications', async () => {
  await delay(120)
  return HttpResponse.json({
    items: notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
  })
})

const markRead = http.patch(
  '/api/notifications/:id/read',
  async ({ params, request }) => {
    await delay(100)
    const item = notifications.find((n) => n.id === params.id)
    if (!item) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Notification not found.'
            : 'اعلان پیدا نشد.',
        },
        { status: 404 },
      )
    }
    item.read = true
    return HttpResponse.json(item)
  },
)

const markAllRead = http.post('/api/notifications/read-all', async () => {
  await delay(120)
  for (const item of notifications) item.read = true
  return HttpResponse.json({ unreadCount: 0 })
})

export const notificationHandlers = [list, markRead, markAllRead]
