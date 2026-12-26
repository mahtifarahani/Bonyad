import {
  card,
  createUiTool,
  type LoadContext,
  list,
  metric,
} from '@bonyad/agent'
import { formatDateRange } from '@bonyad/ravand/table'
import type { QueryClient } from '@tanstack/react-query'
import type { UseNavigateResult } from '@tanstack/react-router'

import { getOrderStatusLabels } from '@/modules/Orders/constants'
import type { Order, OrderStatus } from '@/modules/Orders/types'
import { auth } from '@/modules/Panel/auth'
import { type Locale, pick } from '@/modules/Panel/i18n'
import { reportsQuery } from '@/modules/Reports/api'
import { reportsMessages } from '@/modules/Reports/messages'

import { orderByCodeQuery, orderTotalsQuery, waitingOrdersQuery } from './api'
import { OrderProgress } from './components/OrderProgress'

const DAY = 86_400_000

/** The same number of days, right before the period. */
function periodBefore({ from, to }: { from: string; to: string }) {
  const start = Date.parse(from)
  const days = Math.round((Date.parse(to) - start) / DAY) + 1
  const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
  return { from: iso(start - days * DAY), to: iso(start - DAY) }
}

/**
 * What the assistant may show in this panel. The model gets the names and the `about` lines; the
 * data is loaded here, with the queries the pages use and the access of the person who is signed in.
 */
export function createAssistantTool({
  locale,
  queryClient,
  navigate,
}: {
  locale: Locale
  queryClient: QueryClient
  navigate: UseNavigateResult<string>
}) {
  const say = (fa: string, en: string) => pick(locale, { fa, en })
  const statusLabels = getOrderStatusLabels(locale)
  // The demo's amounts are in toman, which only Persian has a unit for.
  const money = locale === 'fa' ? 'money' : 'number'

  const totals =
    (figure: 'revenue' | 'count') =>
    async ({ range, by, compare }: LoadContext) => {
      const { from, to } = range
      const [now, before] = await Promise.all([
        queryClient.fetchQuery(orderTotalsQuery({ from, to, by })),
        compare
          ? queryClient.fetchQuery(orderTotalsQuery(periodBefore(range)))
          : undefined,
      ])
      return {
        value: now[figure],
        previous: before?.[figure],
        points: now.points.map((point) => ({
          x:
            by === 'status'
              ? statusLabels[point.key as OrderStatus]
              : point.key,
          y: point[figure],
        })),
      }
    }

  const openOrders = ({ range }: { range: { from: string; to: string } }) =>
    void navigate({
      to: '/orders',
      search: { createdAt: formatDateRange(range) },
    })

  return createUiTool({
    name: 'panel.show_ui',
    locale: locale === 'fa' ? 'fa-IR' : 'en-US',
    sources: {
      sales: metric({
        title: say('فروش', 'Sales (toman)'),
        about: 'money from orders, without the cancelled ones',
        unit: money,
        better: 'up',
        by: ['day', 'status'],
        tell: true,
        allowed: () => auth.can('orders.read'),
        load: totals('revenue'),
        open: openOrders,
      }),
      orders: metric({
        title: say('سفارش‌ها', 'Orders'),
        about: 'how many orders came in',
        better: 'up',
        by: ['day', 'status'],
        tell: true,
        allowed: () => auth.can('orders.read'),
        load: totals('count'),
        open: openOrders,
      }),
      waiting_orders: list({
        title: say('در انتظار پرداخت', 'Waiting for payment'),
        about: 'the oldest orders that are not paid yet',
        columns: [
          { key: 'code', label: say('کد', 'Code') },
          { key: 'customer', label: say('مشتری', 'Customer') },
          { key: 'total', label: say('مبلغ', 'Total (toman)'), format: money },
          { key: 'createdAt', label: say('تاریخ', 'Date'), format: 'date' },
        ],
        tell: true,
        allowed: () => auth.can('orders.read'),
        load: async () => {
          const { items, total } =
            await queryClient.fetchQuery(waitingOrdersQuery())
          return {
            total,
            rows: items.map((order) => ({
              ...order,
              customer: pick(locale, {
                fa: order.customer,
                en: order.customerEn,
              }),
            })),
          }
        },
        open: () =>
          void navigate({
            to: '/orders',
            search: { status: ['pending'], sort: 'createdAt' },
          }),
      }),
      order: card<Order>({
        title: say('سفارش', 'Order'),
        about: 'where one order is now',
        id: 'the order code, like ORD-1042',
        allowed: () => auth.can('orders.read'),
        load: ({ id = '' }) => queryClient.fetchQuery(orderByCodeQuery(id)),
        render: (order) => <OrderProgress order={order} />,
        // Not the customer's name or address: the model has no need for them.
        tell: (order) => `${order.code} is ${order.status}`,
      }),
      category_sales: metric({
        title: say('فروش هر دسته', 'Sales by category (toman)'),
        about: 'money from each product category',
        unit: money,
        by: ['category'],
        tell: true,
        allowed: () => auth.can('reports.read'),
        load: async ({ range }) => {
          const { summary, categoryBreakdown } = await queryClient.fetchQuery(
            reportsQuery({ range: formatDateRange(range) }, locale),
          )
          return {
            value: summary.revenue,
            points: categoryBreakdown.map(({ category, revenue }) => ({
              x: reportsMessages[locale].categories[category],
              y: revenue,
            })),
          }
        },
        open: ({ range }) =>
          void navigate({
            to: '/reports',
            search: { range: formatDateRange(range) },
          }),
      }),
    },
    actions: {
      open_returns: {
        label: say('باز کردن مرجوعی‌ها', 'Open returns'),
        about: 'when the person wants to work on a return',
        allowed: () => auth.can('returns.read'),
        run: () => void navigate({ to: '/returns' }),
      },
    },
  })
}
