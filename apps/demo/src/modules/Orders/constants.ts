import type { BadgeProps } from '@bonyad/ui/badge'

import type { Locale } from '@/modules/Panel/i18n'

import type { OrderStatus, PaymentMethod } from './types'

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

/** Badge colours per status, by meaning. */
export const ORDER_STATUS_COLORS: Record<OrderStatus, BadgeProps['color']> = {
  pending: 'warning',
  paid: 'success',
  shipped: 'info',
  cancelled: 'destructive',
}

/** The same colours in a chart: a large area takes the livelier `--chart-N` shade of the badge's colour. */
export const ORDER_STATUS_CHART_COLORS: Record<OrderStatus, string> = {
  pending: 'var(--chart-3)',
  paid: 'var(--chart-2)',
  shipped: 'var(--chart-1)',
  cancelled: 'var(--chart-5)',
}

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as [
  OrderStatus,
  ...OrderStatus[],
]

/** The next step of the fulfilment flow; `undefined` once shipped or cancelled. */
export const NEXT_ORDER_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'paid',
  paid: 'shipped',
}

export const PAYMENT_METHOD_LABELS_BY_LOCALE: Record<
  Locale,
  Record<PaymentMethod, string>
> = {
  fa: {
    online: 'پرداخت آنلاین',
    card: 'کارت به کارت',
    cash: 'پرداخت در محل',
  },
  en: {
    online: 'Online payment',
    card: 'Card transfer',
    cash: 'Cash on delivery',
  },
}

export const getPaymentMethodLabels = (locale: Locale) =>
  PAYMENT_METHOD_LABELS_BY_LOCALE[locale]

export const PAYMENT_METHODS = Object.keys(
  PAYMENT_METHOD_LABELS_BY_LOCALE.fa,
) as [PaymentMethod, ...PaymentMethod[]]
