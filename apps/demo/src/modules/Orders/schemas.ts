import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import { ORDER_STATUS_LABELS, ORDER_STATUSES } from './constants'
import type { Order } from './types'

// --- Orders list: the URL contract (validateSearch of /orders) ---

export const ordersSearch = tableSearch({
  filters: {
    q: z
      .string()
      .optional()
      .meta({ label: 'جستجو', placeholder: 'کد یا نام مشتری' }),
    status: z
      .array(z.enum(ORDER_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['code', 'total', 'createdAt'],
  defaultSort: '-createdAt',
  pageSize: 10,
})

export type OrdersSearch = z.infer<typeof ordersSearch>

// --- Order form ---

const orderItemSchema = z.object({
  name: z.string().min(1, 'نام کالا را وارد کنید'),
  qty: z.number('تعداد را وارد کنید').int().positive('تعداد باید مثبت باشد'),
})

export const orderFormSchema = z
  .object({
    code: z.string().regex(/^ORD-\d{4}$/, 'قالب کد: ORD-1234'),
    customer: z.string().min(3, 'نام مشتری حداقل ۳ حرف است'),
    status: z.enum(ORDER_STATUSES),
    total: z
      .number({ error: 'مبلغ را وارد کنید' })
      .positive('مبلغ باید مثبت باشد'),
    createdAt: z.string().min(1, 'تاریخ ثبت را انتخاب کنید'),
    items: z.array(orderItemSchema).min(1, 'حداقل یک قلم اضافه کنید'),
    /** Only for cancelled orders (see the refine below); `''` otherwise. */
    note: z.string(),
  })
  // A dependent rule: a cancelled order needs a reason.
  .refine((order) => order.status !== 'cancelled' || !!order.note?.trim(), {
    path: ['note'],
    message: 'دلیل لغو را بنویسید',
  })

/** Form state: `total` and `qty` stay empty until the user types them. */
export type OrderFormValues = Omit<
  z.input<typeof orderFormSchema>,
  'total' | 'items'
> & {
  total: number | undefined
  items: { name: string; qty: number | null }[]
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

/** Server order → form values. */
export const toOrderFormValues = ({
  id: _id,
  ...order
}: Order): OrderFormValues => order
