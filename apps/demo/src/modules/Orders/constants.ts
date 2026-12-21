import type { OrderStatus } from './types'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'در انتظار',
  paid: 'پرداخت‌شده',
  shipped: 'ارسال‌شده',
  cancelled: 'لغوشده',
}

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
