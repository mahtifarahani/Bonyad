export type { Order, OrderItem, OrderStatus, PaymentMethod } from '@/mocks/db'

export type OrderAuditField =
  | 'status'
  | 'total'
  | 'shippingFee'
  | 'paymentMethod'
  | 'note'

/** One field diff recorded by the backend (never recorded from the browser). */
export interface OrderAuditChange {
  field: OrderAuditField
  oldValue: string | number | null
  newValue: string | number | null
}

/** One server-side audit entry returned by `GET /api/orders/:id/history`. */
export interface OrderAuditEntry {
  id: string
  at: string
  actor: {
    id: string
    name: string
    nameEn: string
    kind: 'user' | 'system'
  }
  summary: string
  summaryEn: string
  changes: OrderAuditChange[]
}
