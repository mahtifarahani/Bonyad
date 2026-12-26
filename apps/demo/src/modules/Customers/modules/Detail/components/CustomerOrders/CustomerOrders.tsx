import { useMemo } from 'react'

import { createAppColumnHelper, useAppTable } from '@bonyad/ravand/table'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { type Locale, useDemoLocale } from '@/modules/Panel/i18n'

import { type CustomerOrder, customerOrdersQuery } from '../../../../api'
import {
  CUSTOMER_ORDER_STATUS_COLORS,
  CUSTOMER_ORDER_STATUS_LABELS,
} from '../../../../constants'
import { customerText } from '../../../../messages'

const route = getRouteApi('/(app)/customers/$id/orders')

const col = createAppColumnHelper<CustomerOrder>()

function getOrderColumns(locale: Locale) {
  const t = customerText(locale)
  return col.columns([
    col.accessor('code', {
      header: t.orderCode,
      cell: ({ cell }) => (
        <Link
          to="/orders/$id"
          params={{ id: cell.row.original.id }}
          className="font-medium underline-offset-4 hover:underline"
          dir="ltr"
          aria-label={t.viewOrder(cell.row.original.code)}
        >
          {cell.row.original.code}
        </Link>
      ),
      meta: { label: t.orderCode, card: 'title' },
    }),
    col.accessor('status', {
      header: t.orderStatus,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={CUSTOMER_ORDER_STATUS_LABELS[locale]}
          colors={CUSTOMER_ORDER_STATUS_COLORS}
        />
      ),
      meta: { label: t.orderStatus, card: 'badge' },
    }),
    col.accessor(
      (order) => (order.items ?? []).reduce((sum, item) => sum + item.qty, 0),
      {
        id: 'itemsCount',
        header: t.orderItems,
        cell: ({ cell }) => <cell.NumberCell />,
        meta: { label: t.orderItems },
      },
    ),
    col.accessor('total', {
      header: t.orderTotal,
      cell: ({ cell }) => <cell.MoneyCell />,
      meta: { label: t.orderTotal },
    }),
    col.accessor('createdAt', {
      header: t.orderDate,
      cell: ({ cell }) => <cell.DateCell />,
      meta: { label: t.orderDate },
    }),
  ])
}

/** The orders tab: an in-memory table (no URL state) of the customer's orders. */
export function CustomerOrders() {
  const { id } = route.useParams()
  const { data: orders } = useSuspenseQuery(customerOrdersQuery(id))
  const { locale } = useDemoLocale()
  const columns = useMemo(() => getOrderColumns(locale), [locale])
  const table = useAppTable({ columns, data: orders })
  return (
    <table.AppTable>
      <table.DataTable emptyTitle={customerText(locale).noOrders} />
    </table.AppTable>
  )
}
