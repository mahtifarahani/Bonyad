import { createAppColumnHelper, selectColumn } from '@bonyad/ravand/table'

import { ORDER_STATUS_LABELS, ORDER_STATUS_VARIANTS } from '../../constants'
import type { Order } from '../../types'
import { OrderRowActions } from '../OrderRowActions/OrderRowActions'

const col = createAppColumnHelper<Order>()

export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', {
    header: ({ header }) => <header.DataTableColumnHeader title="کد" />,
    cell: ({ cell }) => <cell.LtrCell />,
    meta: { label: 'کد' },
  }),
  col.accessor('customer', {
    header: 'مشتری',
    cell: ({ cell }) => <cell.TextCell />,
    meta: { card: 'subtitle' },
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={ORDER_STATUS_LABELS}
        variants={ORDER_STATUS_VARIANTS}
      />
    ),
    meta: { card: 'badge' },
  }),
  col.accessor('total', {
    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
    cell: ({ cell }) => <cell.MoneyCell />,
    meta: { label: 'مبلغ' },
  }),
  col.accessor('createdAt', {
    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,
    cell: ({ cell }) => <cell.DateCell />,
    meta: { label: 'تاریخ ثبت' },
  }),
  col.display({
    id: 'actions',
    header: () => <span className="sr-only">عملیات</span>,
    enableHiding: false,
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  }),
])
