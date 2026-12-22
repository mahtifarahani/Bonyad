import { createAppColumnHelper, selectColumn } from '@bonyad/ravand/table'

import type { Locale } from '@/modules/Panel/i18n'

import {
  ORDER_STATUS_LABELS_BY_LOCALE,
  ORDER_STATUS_VARIANTS,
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
      cell: ({ cell }) => <cell.LtrCell />,
    }),
    col.accessor(
      (order) =>
        locale === 'en' ? (order.customerEn ?? order.customer) : order.customer,
      {
        id: 'customer',
        header: t.customer,
        cell: ({ cell }) => <cell.TextCell />,
        meta: { card: 'subtitle' },
      },
    ),
    col.accessor('status', {
      header: t.status,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={ORDER_STATUS_LABELS_BY_LOCALE[locale]}
          variants={ORDER_STATUS_VARIANTS}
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
    col.display({
      id: 'actions',
      header: () => <span className="sr-only">{t.actions}</span>,
      enableHiding: false,
      cell: ({ row }) => <OrderRowActions order={row.original} />,
    }),
  ])
}

/** Persian columns: the default. */
export const orderColumns = getOrderColumns('fa')
