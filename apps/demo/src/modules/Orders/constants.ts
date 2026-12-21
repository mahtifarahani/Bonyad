import type { Locale } from '@/modules/Panel/i18n'

import type { OrderStatus } from './types'

/** The status labels per language. */
export const ORDER_STATUS_LABELS_BY_LOCALE: Record<
  Locale,
  Record<OrderStatus, string>
> = {
  fa: {
    pending: 'در انتظار',
    paid: 'پرداخت‌شده',
    shipped: 'ارسال‌شده',
    cancelled: 'لغوشده',
  },
  en: {
    pending: 'Pending',
    paid: 'Paid',
    shipped: 'Shipped',
    cancelled: 'Cancelled',
  },
}

export const getOrderStatusLabels = (locale: Locale) =>
  ORDER_STATUS_LABELS_BY_LOCALE[locale]

/** Persian labels: the default, kept for code that doesn't care about the language. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> =
  ORDER_STATUS_LABELS_BY_LOCALE.fa

/** Badge variants per status (Bonyad has no status colours; see the spec §3.3). */
export const ORDER_STATUS_VARIANTS = {
  pending: 'outline',
  paid: 'secondary',
  shipped: 'default',
  cancelled: 'destructive',
} as const satisfies Record<OrderStatus, string>

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as [
  OrderStatus,
  ...OrderStatus[],
]

/** The next step of the fulfilment flow; `undefined` once shipped or cancelled. */
export const NEXT_ORDER_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'paid',
  paid: 'shipped',
}
