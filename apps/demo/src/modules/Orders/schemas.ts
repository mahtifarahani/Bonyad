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

/** Form state: `customerId`, `shippingFee`, and each item's `productId`/`qty` may be empty before input. */
export type OrderFormValues = Omit<
  z.input<typeof orderFormSchema>,
  'customerId' | 'shippingFee' | 'items'
> & {
  customerId: string | undefined
  shippingFee: number | undefined
  items: { productId: string | undefined; qty: number | undefined }[]
}

export const emptyOrderItem: OrderFormValues['items'][number] = {
  productId: undefined,
  qty: 1,
}

export const DEFAULT_SHIPPING_FEE = 90_000

export const createEmptyOrderForm = (code = ''): OrderFormValues => ({
  code,
  customerId: undefined,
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
