import { delay, http, HttpResponse } from 'msw'

import {
  customers,
  isEnglishRequest,
  type Order,
  type OrderItem,
  orders,
  type PaymentMethod,
  products,
} from '../db'

export type ReturnStatus = 'pending' | 'approved' | 'rejected'
export type ReturnReasonCategory =
  | 'damaged'
  | 'wrong_item'
  | 'not_as_described'
  | 'changed_mind'
export type ReturnPhotoKind = 'box' | 'product' | 'defect' | 'label'

export interface ReturnPhoto {
  id: string
  kind: ReturnPhotoKind
  captionFa: string
  captionEn: string
}

export interface ReturnHistoryItem {
  id: string
  at: string
  actorFa: string
  actorEn: string
  actionFa: string
  actionEn: string
  tone?: 'info' | 'success' | 'destructive' | 'warning'
}

export interface ReturnRequest {
  id: string
  code: string
  status: ReturnStatus
  orderId: string
  orderCode: string
  orderDate: string
  orderTotal: number
  orderItemsCount: number
  orderPaymentMethod: PaymentMethod
  customerId: string
  customerName: string
  customerNameEn: string
  customerEmail: string
  customerPhone: string
  customerCity: string
  customerCityEn: string
  customerTier: 'vip' | 'regular' | 'new'
  customerOrdersCount: number
  customerTotalSpent: number
  productId: string
  productName: string
  productNameEn: string
  productSku: string
  qty: number
  amount: number
  refundedAmount?: number
  reasonCategory: ReturnReasonCategory
  reasonFa: string
  reasonEn: string
  photos: ReturnPhoto[]
  createdAt: string
  resolvedAt?: string
  decisionNote?: string
  decisionNoteEn?: string
  history: ReturnHistoryItem[]
}

const HOUR = 3_600_000

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * HOUR).toISOString()

interface SeedSpec {
  id: string
  code: string
  orderOffsetFromEnd: number
  status: ReturnStatus
  waitHours: number
  resolvedHoursAgo?: number
  reasonCategory: ReturnReasonCategory
  reasonFa: string
  reasonEn: string
  photos: ReturnPhoto[]
  partialRatio?: number
  decisionNote?: string
  decisionNoteEn?: string
}

const SEED_SPECS: SeedSpec[] = [
  {
    id: 'ret-1',
    code: 'RET-401',
    orderOffsetFromEnd: 4,
    status: 'pending',
    waitHours: 76,
    reasonCategory: 'damaged',
    reasonFa:
      'گوشهٔ بسته‌بندی در مسیر پست ضربه خورده و بدنهٔ کالا خط عمیق برداشته است. عکس جعبه و قسمت آسیب‌دیده را پیوست کردم.',
    reasonEn:
      'The parcel corner was crushed in transit and the item casing has a deep scratch. Attached photos of the box and the damaged area.',
    photos: [
      {
        id: 'p-1',
        kind: 'box',
        captionFa: 'آسیب‌دیدگی کارتن بیرونی',
        captionEn: 'Crushed outer shipping carton',
      },
      {
        id: 'p-2',
        kind: 'defect',
        captionFa: 'نمای نزدیک خط‌افتادگی بدنه',
        captionEn: 'Close-up of casing scratch',
      },
      {
        id: 'p-3',
        kind: 'label',
        captionFa: 'برچسب مرسوله و شمارهٔ پیگیری',
        captionEn: 'Shipping label and tracking barcode',
      },
    ],
  },
  {
    id: 'ret-2',
    code: 'RET-402',
    orderOffsetFromEnd: 9,
    status: 'pending',
    waitHours: 49,
    reasonCategory: 'wrong_item',
    reasonFa:
      'در سفارش من رنگ مشکی ثبت شده بود اما نسخهٔ دیگری داخل بسته ارسال شده است. پلمب محصول هنوز باز نشده.',
    reasonEn:
      'My order was for the matte black variant, but a different edition arrived inside the sealed box. Seal is still intact.',
    photos: [
      {
        id: 'p-4',
        kind: 'product',
        captionFa: 'کالای دریافت‌شده با پلمب سالم',
        captionEn: 'Received product with unopened seal',
      },
      {
        id: 'p-5',
        kind: 'label',
        captionFa: 'کد بارکد روی جعبه',
        captionEn: 'SKU barcode on the box',
      },
    ],
  },
  {
    id: 'ret-3',
    code: 'RET-403',
    orderOffsetFromEnd: 14,
    status: 'pending',
    waitHours: 29,
    reasonCategory: 'not_as_described',
    reasonFa:
      'کیفیت چاپ چند صفحهٔ میانی کم‌رنگ است و با نمونهٔ معرفی‌شده در صفحهٔ محصول تفاوت دارد. لطفاً تعویض یا بازگشت وجه انجام شود.',
    reasonEn:
      'Several middle pages have faded ink compared to the product preview. Requesting a refund or replacement.',
    photos: [
      {
        id: 'p-6',
        kind: 'defect',
        captionFa: 'نمای چاپ کم‌رنگ صفحات',
        captionEn: 'Faded print on inner pages',
      },
    ],
  },
  {
    id: 'ret-4',
    code: 'RET-404',
    orderOffsetFromEnd: 18,
    status: 'pending',
    waitHours: 16,
    reasonCategory: 'changed_mind',
    reasonFa:
      'این کالا را به‌عنوان هدیه خریده بودم اما پیش از تحویل، فرد مورد نظر همان مدل را تهیه کرده است. بسته کاملاً دست‌نخورده است.',
    reasonEn:
      'Bought this as a gift, but the recipient already picked up the same model before delivery. Package is completely untouched.',
    photos: [],
  },
  {
    id: 'ret-5',
    code: 'RET-405',
    orderOffsetFromEnd: 23,
    status: 'pending',
    waitHours: 7,
    reasonCategory: 'damaged',
    reasonFa:
      'کلید تنظیم دستگاه لق است و هنگام اتصال صدا قطع و وصل می‌شود. در همان روز تحویل متوجه ایراد شدم.',
    reasonEn:
      'The control dial feels loose and audio cuts out intermittently. Noticed the defect on the day of delivery.',
    photos: [
      {
        id: 'p-7',
        kind: 'product',
        captionFa: 'نمای کلی دستگاه روی میز',
        captionEn: 'Full device view on desk',
      },
      {
        id: 'p-8',
        kind: 'defect',
        captionFa: 'قسمت کلید و پورت اتصال',
        captionEn: 'Control dial and connector port',
      },
    ],
  },
  {
    id: 'ret-6',
    code: 'RET-406',
    orderOffsetFromEnd: 28,
    status: 'pending',
    waitHours: 3,
    reasonCategory: 'wrong_item',
    reasonFa:
      'تعداد اقلام داخل بسته یک عدد کمتر از فاکتور است. درخواست بازگشت مبلغ قلم کسری را دارم.',
    reasonEn:
      'One unit is missing from the parcel compared to the invoice. Requesting a refund for the missing item.',
    photos: [
      {
        id: 'p-9',
        kind: 'box',
        captionFa: 'محتویات کامل بسته هنگام بازگشایی',
        captionEn: 'All items found inside the parcel',
      },
    ],
  },
  {
    id: 'ret-7',
    code: 'RET-407',
    orderOffsetFromEnd: 34,
    status: 'approved',
    waitHours: 92,
    resolvedHoursAgo: 18,
    reasonCategory: 'damaged',
    reasonFa: 'دستهٔ ماگ هنگام حمل‌ونقل شکسته بود.',
    reasonEn: 'The mug handle arrived cracked during transit.',
    photos: [
      {
        id: 'p-10',
        kind: 'defect',
        captionFa: 'ترک روی دستهٔ سرامیکی',
        captionEn: 'Crack along the ceramic handle',
      },
    ],
    partialRatio: 1,
    decisionNote: 'بازگشت کامل وجه به کارت مشتری تأیید شد.',
    decisionNoteEn: 'Full refund approved back to customer card.',
  },
  {
    id: 'ret-8',
    code: 'RET-408',
    orderOffsetFromEnd: 40,
    status: 'approved',
    waitHours: 118,
    resolvedHoursAgo: 42,
    reasonCategory: 'not_as_described',
    reasonFa: 'خط و خش جزئی روی پایه وجود داشت؛ با تخفیف جزئی نگه می‌دارم.',
    reasonEn:
      'Minor scuff on the base; happy to keep it with a partial refund.',
    photos: [
      {
        id: 'p-11',
        kind: 'defect',
        captionFa: 'خط جزئی زیر پایه',
        captionEn: 'Minor scuff under the stand',
      },
    ],
    partialRatio: 0.35,
    decisionNote: 'بازگشت بخشی از مبلغ (۳۵٪) با توافق مشتری انجام شد.',
    decisionNoteEn: 'Partial refund (35%) agreed with customer.',
  },
  {
    id: 'ret-9',
    code: 'RET-409',
    orderOffsetFromEnd: 46,
    status: 'rejected',
    waitHours: 144,
    resolvedHoursAgo: 65,
    reasonCategory: 'changed_mind',
    reasonFa: 'بعد از دو هفته استفاده تصمیم به تعویض مدل گرفتم.',
    reasonEn: 'Decided to switch models after two weeks of use.',
    photos: [],
    decisionNote: 'مهلت ۷ روزهٔ مرجوعی بدون نقص کالا به پایان رسیده بود.',
    decisionNoteEn: 'Outside the 7-day return window for non-defective items.',
  },
]

/** Only an order that has arrived can come back: shipped, at least two days before the request. */
const returnableOrders = (waitHours: number) =>
  orders.filter(
    (o) =>
      o.status === 'shipped' &&
      Date.parse(o.createdAt) < Date.now() - (waitHours + 48) * HOUR,
  )

/** What a request says about its order, customer and item. */
function orderFacts(order: Order, item: OrderItem) {
  const customer =
    customers.find((c) => c.id === order.customerId) ?? customers[0]
  const product = products.find((p) => p.id === item.productId) ?? products[0]
  return {
    orderId: order.id,
    orderCode: order.code,
    orderDate: order.createdAt,
    orderTotal: order.total,
    orderItemsCount: order.items.reduce((sum, entry) => sum + entry.qty, 0),
    orderPaymentMethod: order.paymentMethod,
    customerId: customer.id,
    customerName: customer.name,
    customerNameEn: customer.nameEn,
    customerEmail: customer.email,
    customerPhone: customer.phone,
    customerCity: customer.city,
    customerCityEn: customer.cityEn,
    customerTier: customer.tier,
    customerOrdersCount: customer.ordersCount,
    customerTotalSpent: customer.totalSpent,
    productId: product.id,
    productName: item.name,
    productNameEn: item.nameEn,
    productSku: product.sku,
    qty: item.qty,
    amount: item.price * item.qty,
  }
}

const returnsList: ReturnRequest[] = SEED_SPECS.map((spec) => {
  const returnable = returnableOrders(spec.waitHours)
  const order = returnable.at(-1 - spec.orderOffsetFromEnd) ?? orders[0]
  const customer =
    customers.find((c) => c.id === order.customerId) ?? customers[0]
  const item = order.items[0]
  const createdAt = hoursAgo(spec.waitHours)
  const amount = item.price * item.qty
  const refundedAmount =
    spec.status === 'approved'
      ? Math.round((amount * (spec.partialRatio ?? 1)) / 1000) * 1000
      : undefined
  const resolvedAt =
    spec.resolvedHoursAgo !== undefined
      ? hoursAgo(spec.resolvedHoursAgo)
      : undefined

  const history: ReturnHistoryItem[] = [
    {
      id: `${spec.id}-h1`,
      at: createdAt,
      actorFa: customer.name,
      actorEn: customer.nameEn,
      actionFa: 'درخواست مرجوعی ثبت شد.',
      actionEn: 'Return request submitted.',
      tone: 'info',
    },
    {
      id: `${spec.id}-h2`,
      at: hoursAgo(Math.max(1, spec.waitHours - 1)),
      actorFa: 'سامانهٔ انبار',
      actorEn: 'Warehouse system',
      actionFa: 'فاکتور و تاریخ تحویل سفارش تطبیق داده شد.',
      actionEn: 'Invoice and delivery date verified.',
    },
  ]

  if (spec.status === 'approved' && resolvedAt) {
    history.push({
      id: `${spec.id}-h3`,
      at: resolvedAt,
      actorFa: 'نیما کاظمی',
      actorEn: 'Nima Kazemi',
      actionFa: spec.decisionNote ?? 'مرجوعی تأیید شد.',
      actionEn: spec.decisionNoteEn ?? 'Return approved.',
      tone: 'success',
    })
  } else if (spec.status === 'rejected' && resolvedAt) {
    history.push({
      id: `${spec.id}-h3`,
      at: resolvedAt,
      actorFa: 'نیما کاظمی',
      actorEn: 'Nima Kazemi',
      actionFa: spec.decisionNote ?? 'درخواست رد شد.',
      actionEn: spec.decisionNoteEn ?? 'Return rejected.',
      tone: 'destructive',
    })
  }

  return {
    id: spec.id,
    code: spec.code,
    status: spec.status,
    ...orderFacts(order, item),
    refundedAmount,
    reasonCategory: spec.reasonCategory,
    reasonFa: spec.reasonFa,
    reasonEn: spec.reasonEn,
    photos: spec.photos,
    createdAt,
    resolvedAt,
    decisionNote: spec.decisionNote,
    decisionNoteEn: spec.decisionNoteEn,
    history,
  }
})

const list = http.get('/api/returns', async ({ request }) => {
  await delay(180)
  const tab = new URL(request.url).searchParams.get('tab') ?? 'queue'
  const queueItems = returnsList
    .filter((r) => r.status === 'pending')
    .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
  const doneItems = returnsList
    .filter((r) => r.status !== 'pending')
    .toSorted((a, b) =>
      (b.resolvedAt ?? b.createdAt).localeCompare(a.resolvedAt ?? a.createdAt),
    )

  return HttpResponse.json({
    items: tab === 'done' ? doneItems : queueItems,
    counts: {
      queue: queueItems.length,
      done: doneItems.length,
    },
  })
})

const create = http.post('/api/returns', async ({ request }) => {
  await delay(180)
  const input = (await request.json()) as {
    orderId: string
    productId: string
    qty: number
    reasonCategory: ReturnReasonCategory
    reason: string
  }
  const en = isEnglishRequest(request)
  const order = orders.find((o) => o.id === input.orderId)
  const item = order?.items.find((i) => i.productId === input.productId)
  const invalid = (field: string, message: string) =>
    HttpResponse.json(
      {
        message: en ? 'Validation failed.' : 'اطلاعات نامعتبر است.',
        errors: { [field]: message },
      },
      { status: 422 },
    )
  if (!order || !item) {
    return invalid(
      'productId',
      en ? 'This order has no such item.' : 'این کالا در سفارش نیست.',
    )
  }
  // A rule only the server knows: one open request for each item of an order.
  if (
    returnsList.some(
      (r) =>
        r.status === 'pending' &&
        r.orderId === order.id &&
        r.productId === item.productId,
    )
  ) {
    return invalid(
      'productId',
      en
        ? 'This item already has a return in the queue.'
        : 'برای این کالا یک مرجوعی در صف است.',
    )
  }
  if (input.qty > item.qty) {
    return invalid(
      'qty',
      en
        ? 'The order has fewer of this item.'
        : 'تعداد این کالا در سفارش کمتر است.',
    )
  }

  const number = returnsList.length + 1
  const createdAt = new Date().toISOString()
  const created: ReturnRequest = {
    id: `ret-${number}`,
    code: `RET-${400 + number}`,
    status: 'pending',
    ...orderFacts(order, { ...item, qty: input.qty }),
    reasonCategory: input.reasonCategory,
    reasonFa: input.reason,
    reasonEn: input.reason,
    photos: [],
    createdAt,
    history: [
      {
        id: `ret-${number}-h1`,
        at: createdAt,
        actorFa: 'نیما کاظمی',
        actorEn: 'Nima Kazemi',
        actionFa: 'درخواست مرجوعی ثبت شد.',
        actionEn: 'Return request submitted.',
        tone: 'info',
      },
    ],
  }
  returnsList.push(created)
  return HttpResponse.json(created, { status: 201 })
})

const approve = http.post(
  '/api/returns/:id/approve',
  async ({ params, request }) => {
    await delay(180)
    const item = returnsList.find((r) => r.id === params.id)
    const en = isEnglishRequest(request)
    if (!item) {
      return HttpResponse.json(
        {
          message: en
            ? 'Return request not found.'
            : 'درخواست مرجوعی پیدا نشد.',
        },
        { status: 404 },
      )
    }
    const { refundAmount, note } = (await request.json()) as {
      refundAmount: number
      note?: string
    }
    if (
      typeof refundAmount !== 'number' ||
      refundAmount <= 0 ||
      refundAmount > item.amount
    ) {
      return HttpResponse.json(
        {
          message: en ? 'Validation failed.' : 'مبلغ بازگشت نامعتبر است.',
          errors: {
            refundAmount: en
              ? 'Refund amount must be between 1 and the item amount.'
              : 'مبلغ بازگشت باید بین ۱ تا سقف مبلغ کالا باشد.',
          },
        },
        { status: 422 },
      )
    }

    const now = new Date().toISOString()
    const isPartial = refundAmount < item.amount
    const trimmed = note?.trim()
    item.status = 'approved'
    item.refundedAmount = refundAmount
    item.resolvedAt = now
    item.decisionNote =
      trimmed ||
      (isPartial
        ? 'بازگشت بخشی از مبلغ تأیید شد.'
        : 'بازگشت کامل مبلغ تأیید شد.')
    item.decisionNoteEn =
      trimmed ||
      (isPartial ? 'Partial refund approved.' : 'Full refund approved.')
    item.history.push({
      id: `${item.id}-h${item.history.length + 1}`,
      at: now,
      actorFa: 'نیما کاظمی',
      actorEn: 'Nima Kazemi',
      actionFa: item.decisionNote,
      actionEn: item.decisionNoteEn,
      tone: 'success',
    })
    return HttpResponse.json(item)
  },
)

const reject = http.post(
  '/api/returns/:id/reject',
  async ({ params, request }) => {
    await delay(180)
    const item = returnsList.find((r) => r.id === params.id)
    const en = isEnglishRequest(request)
    if (!item) {
      return HttpResponse.json(
        {
          message: en
            ? 'Return request not found.'
            : 'درخواست مرجوعی پیدا نشد.',
        },
        { status: 404 },
      )
    }
    const { reason } = (await request.json()) as { reason: string }
    const trimmed = reason?.trim()
    if (!trimmed) {
      return HttpResponse.json(
        {
          message: en ? 'Validation failed.' : 'اطلاعات نامعتبر است.',
          errors: {
            reason: en
              ? 'Please enter a reason for rejecting this return.'
              : 'دلیل رد درخواست را وارد کنید.',
          },
        },
        { status: 422 },
      )
    }

    const now = new Date().toISOString()
    item.status = 'rejected'
    item.resolvedAt = now
    item.decisionNote = trimmed
    item.decisionNoteEn = trimmed
    item.history.push({
      id: `${item.id}-h${item.history.length + 1}`,
      at: now,
      actorFa: 'نیما کاظمی',
      actorEn: 'Nima Kazemi',
      actionFa: trimmed,
      actionEn: trimmed,
      tone: 'destructive',
    })
    return HttpResponse.json(item)
  },
)

export const returnHandlers = [list, create, approve, reject]
