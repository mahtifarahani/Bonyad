import {
  actionsColumn,
  createAppColumnHelper,
  selectColumn,
} from '@bonyad/ravand/table'
import { Link } from '@tanstack/react-router'

import { CustomerHoverCard } from '@/modules/Customers/components/CustomerHoverCard'
import type { Locale } from '@/modules/Panel/i18n'

import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS_BY_LOCALE,
} from '../../constants'
import { getOrdersMessages } from '../../messages'
import type { Order } from '../../types'
import { OrderRowActions } from '../OrderRowActions/OrderRowActions'

const col = createAppColumnHelper<Order>()

/** The orders table's columns, with headers, status labels and customer names in the given language. */
export const getOrderColumns = (locale: Locale) => {
  const t = getOrdersMessages(locale).columns
  return col.columns([
    selectColumn<Order>(),
    col.accessor('code', {
      header: t.code,
      cell: ({ row }) => (
        <Link
          to="/orders/$id"
          params={{ id: row.original.id }}
          dir="ltr"
          className="inline-block font-medium underline-offset-4 hover:underline"
        >
          {row.original.code}
        </Link>
      ),
      meta: { label: t.code, card: 'title' },
    }),
    col.accessor(
      (order) =>
        locale === 'en' ? (order.customerEn ?? order.customer) : order.customer,
      {
        id: 'customer',
        header: t.customer,
        cell: ({ row }) => (
          <CustomerHoverCard
            customerId={row.original.customerId}
            name={
              locale === 'en'
                ? (row.original.customerEn ?? row.original.customer)
                : row.original.customer
            }
          />
        ),
        meta: { label: t.customer, card: 'subtitle' },
      },
    ),
    col.accessor('status', {
      header: t.status,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={ORDER_STATUS_LABELS_BY_LOCALE[locale]}
          colors={ORDER_STATUS_COLORS}
        />
      ),
      meta: { card: 'badge' },
    }),
    col.accessor('total', {
      header: t.total,
      cell: ({ cell }) => <cell.MoneyCell />,
    }),
    col.accessor('createdAt', {
      header: t.createdAt,
      cell: ({ cell }) => <cell.DateCell />,
    }),
    actionsColumn<Order>((order) => <OrderRowActions order={order} />, {
      label: t.actions,
    }),
  ])
}

/** Persian columns: the default. */
export const orderColumns = getOrderColumns('fa')
