import { dateRange, tableSearch } from '@bonyad/ravand/table'
import { toISODate } from '@bonyad/ui/lib/locale'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import {
  ORDER_STATUS_LABELS_BY_LOCALE,
  ORDER_STATUSES,
  PAYMENT_METHODS,
} from './constants'
import { getOrdersMessages } from './messages'
import type { Order } from './types'

// --- Orders list: the URL contract (validateSearch of /orders) ---

export const ORDER_VIEWS = ['table', 'board'] as const
export type OrderView = (typeof ORDER_VIEWS)[number]

export const ORDER_DATE_PRESETS = ['today', '7d', '30d'] as const
export type OrderDatePreset = (typeof ORDER_DATE_PRESETS)[number]

/** Resolves a relative date preset into local ISO dates (`yyyy-MM-dd`) so saved views never go stale. */
export function resolveDatePreset(preset: OrderDatePreset): {
  from: string
  to: string
} {
  const now = new Date()
  const to = toISODate(now)
  const start = new Date(now)
  if (preset === '7d') start.setDate(start.getDate() - 6)
  else if (preset === '30d') start.setDate(start.getDate() - 29)
  return { from: toISODate(start), to }
}

const createOrdersSearch = (locale: Locale) => {
  const t = getOrdersMessages(locale).fields
  return tableSearch({
    filters: {
      q: z
        .string()
        .optional()
        .meta({ label: t.search, placeholder: t.searchPlaceholder }),
      status: z.array(z.enum(ORDER_STATUSES)).optional().meta({
        label: t.status,
        options: ORDER_STATUS_LABELS_BY_LOCALE[locale],
      }),
      createdAt: dateRange().optional().meta({ label: t.createdAt }),
      view: z.enum(ORDER_VIEWS).optional().meta({ hidden: true }),
      savedView: z.string().optional().meta({ hidden: true }),
      datePreset: z.enum(ORDER_DATE_PRESETS).optional().meta({ hidden: true }),
      cols: z.string().optional().meta({ hidden: true }),
    },
    sort: ['code', 'total', 'createdAt'],
    defaultSort: '-createdAt',
    pageSize: 10,
  })
}

/** Persian: the default, and what the route's `validateSearch` uses (the URL is the same in both languages). */
export const ordersSearch = createOrdersSearch('fa')

/** The same URL contract with the filter bar's labels in each language. */
export const ordersSearchByLocale: Record<Locale, typeof ordersSearch> = {
  fa: ordersSearch,
  en: createOrdersSearch('en'),
}

export type OrdersSearch = z.infer<typeof ordersSearch>

// --- Order form ---

/** The order form's rules, with the messages in the given language. */
export function createOrderFormSchema(locale: Locale) {
  const t = getOrdersMessages(locale).validation
  const orderItemSchema = z.object({
    productId: z.string({ error: t.productRequired }).min(1, t.productRequired),
    qty: z.number({ error: t.qty }).int().positive(t.qtyPositive),
  })

  return (
    z
      .object({
        code: z.string().regex(/^ORD-\d{4}$/, t.code),
        customerId: z
          .string({ error: t.customerRequired })
          .min(1, t.customerRequired),
        status: z.enum(ORDER_STATUSES),
        paymentMethod: z.enum(PAYMENT_METHODS),
        shippingFee: z
          .number({ error: t.shippingFee })
          .min(0, t.shippingFeeNonNegative),
        createdAt: z.string().min(1, t.createdAt),
        items: z.array(orderItemSchema).min(1, t.items),
        /** Only for cancelled orders (see the refine below); `''` otherwise. */
        note: z.string(),
      })
      // A dependent rule: a cancelled order needs a reason.
      .refine((order) => order.status !== 'cancelled' || !!order.note?.trim(), {
        path: ['note'],
        message: t.note,
      })
  )
}

/** Persian messages: the default. */
export const orderFormSchema = createOrderFormSchema('fa')

/**
 * Form state. A text, a date and a picked id are empty as `''`, which the schema's `.min(1, …)`
 * refuses. A number has no empty value, so only the numbers may be `undefined`.
 */
export type OrderFormValues = Omit<
  z.input<typeof orderFormSchema>,
  'shippingFee' | 'items'
> & {
  shippingFee: number | undefined
  items: { productId: string; qty: number | undefined }[]
}

export const emptyOrderItem: OrderFormValues['items'][number] = {
  productId: '',
  qty: 1,
}

export const DEFAULT_SHIPPING_FEE = 90_000

export const createEmptyOrderForm = (code = ''): OrderFormValues => ({
  code,
  customerId: '',
  status: 'pending',
  paymentMethod: 'online',
  shippingFee: DEFAULT_SHIPPING_FEE,
  createdAt: toISODate(new Date()),
  items: [{ ...emptyOrderItem }],
  note: '',
})

export const emptyOrderForm: OrderFormValues = createEmptyOrderForm()

/** Server order → form values: only what the form edits. */
export const toOrderFormValues = (order: Order): OrderFormValues => ({
  code: order.code,
  customerId: order.customerId,
  status: order.status,
  paymentMethod: order.paymentMethod,
  shippingFee: order.shippingFee,
  createdAt: order.createdAt,
  items: order.items.map(({ productId, qty }) => ({ productId, qty })),
  note: order.note,
})
