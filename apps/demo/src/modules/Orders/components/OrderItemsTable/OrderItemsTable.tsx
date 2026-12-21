import { createAppColumnHelper, useAppTable } from '@bonyad/ravand/table'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { orderQuery } from '../../api'
import type { OrderItem } from '../../types'

const route = getRouteApi('/(app)/orders/$id/items')

const col = createAppColumnHelper<OrderItem>()
const itemColumns = col.columns([
  col.accessor('name', {
    header: 'کالا',
    cell: ({ cell }) => <cell.TextCell />,
  }),
  col.accessor('qty', {
    header: 'تعداد',
    cell: ({ cell }) => <cell.NumberCell />,
  }),
])

/** The items tab: an in-memory table (no URL state, no query) of the order's lines. */
export function OrderItemsTable() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const table = useAppTable({ columns: itemColumns, data: order.items })
  return (
    <table.AppTable>
      <table.DataTable emptyTitle="این سفارش قلمی ندارد" />
    </table.AppTable>
  )
}
