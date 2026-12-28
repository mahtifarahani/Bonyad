import { delay, HttpResponse, http } from 'msw'

import type { OrderAuditEntry } from '@/modules/Orders/types'

import { orders } from '../db'

/**
 * Builds deterministic server-side audit entries for a demo order.
 * In a real backend this log is written by the server on every mutation and filtered by the
 * reader's field-level permissions before returning.
 */
function buildAuditForOrder(orderId: string): OrderAuditEntry[] | null {
  const order = orders.find((o) => o.id === orderId)
  if (!order) return null

  const baseDate = new Date(`${order.createdAt}T09:15:00.000Z`)
  const atOffset = (hours: number) =>
    new Date(baseDate.getTime() + hours * 3_600_000).toISOString()

  const oldTotal = Math.max(0, order.total - 150_000)
  const oldShipping = Math.max(0, order.shippingFee - 25_000)

  const entries: OrderAuditEntry[] = [
    {
      id: `${order.id}-4`,
      at: atOffset(6),
      actor: {
        id: 'u-admin',
        name: 'مهدی فراهانی',
        nameEn: 'Mahdi Farahani',
        kind: 'user',
      },
      summary: 'اصلاح مبلغ و هزینهٔ ارسال',
      summaryEn: 'Adjusted order total and shipping fee',
      changes: [
        { field: 'total', oldValue: oldTotal, newValue: order.total },
        {
          field: 'shippingFee',
          oldValue: oldShipping,
          newValue: order.shippingFee,
        },
      ],
    },
    {
      id: `${order.id}-3`,
      at: atOffset(4),
      actor: {
        id: 'u-manager',
        name: 'نیما کاظمی',
        nameEn: 'Nima Kazemi',
        kind: 'user',
      },
      summary: 'تغییر وضعیت سفارش',
      summaryEn: 'Updated order status',
      changes: [
        { field: 'status', oldValue: 'pending', newValue: order.status },
      ],
    },
    {
      id: `${order.id}-2`,
      at: atOffset(2),
      actor: {
        id: 'sys-gateway',
        name: 'درگاه پرداخت',
        nameEn: 'Payment gateway',
        kind: 'system',
      },
      summary: 'تأیید تراکنش بانکی',
      summaryEn: 'Payment webhook verified',
      changes: [
        {
          field: 'paymentMethod',
          oldValue: null,
          newValue: order.paymentMethod,
        },
      ],
    },
    {
      id: `${order.id}-1`,
      at: atOffset(0),
      actor: {
        id: 'sys-store',
        name: 'سامانهٔ فروشگاه',
        nameEn: 'Store system',
        kind: 'system',
      },
      summary: 'ثبت اولیهٔ سفارش',
      summaryEn: 'Order created',
      changes: [{ field: 'status', oldValue: null, newValue: 'pending' }],
    },
  ]

  return entries
}

const getOrderAudit = http.get(
  '/api/orders/:id/history',
  async ({ params }) => {
    await delay(120)
    const entries = buildAuditForOrder(String(params.id))
    return entries
      ? HttpResponse.json(entries)
      : new HttpResponse(null, { status: 404 })
  },
)

export const orderAuditHandlers = [getOrderAudit]
