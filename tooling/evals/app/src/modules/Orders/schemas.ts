import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import { ORDER_STATUS_LABELS_BY_LOCALE, ORDER_STATUSES } from './constants'
import { getOrdersMessages } from './messages'
import type { Order } from './types'

// --- Orders list: the URL contract (validateSearch of /orders) ---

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
    name: z.string().min(1, t.itemName),
    qty: z.number(t.qty).int().positive(t.qtyPositive),
  })

  return (
    z
      .object({
        code: z.string().regex(/^ORD-\d{4}$/, t.code),
        customer: z.string().min(3, t.customer),
        status: z.enum(ORDER_STATUSES),
        total: z.number({ error: t.total }).positive(t.totalPositive),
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

/** Form state: `total` and `qty` stay empty until the user types them. */
export type OrderFormValues = Omit<
  z.input<typeof orderFormSchema>,
  'total' | 'items'
> & {
  total: number | undefined
  items: { name: string; qty: number | undefined }[]
}

export const emptyOrderItem: OrderFormValues['items'][number] = {
  name: '',
  qty: 1,
}

export const emptyOrderForm: OrderFormValues = {
  code: '',
  customer: '',
  status: 'pending',
  total: undefined,
  createdAt: '',
  items: [emptyOrderItem],
  note: '',
}

/** Server order → form values: only what the form edits (no id, no English or customer-link fields). */
export const toOrderFormValues = (order: Order): OrderFormValues => ({
  code: order.code,
  customer: order.customer,
  status: order.status,
  total: order.total,
  createdAt: order.createdAt,
  items: order.items.map(({ name, qty }) => ({ name, qty })),
  note: order.note,
})
