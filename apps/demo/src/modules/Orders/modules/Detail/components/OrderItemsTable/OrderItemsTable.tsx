import { createAppColumnHelper, useAppTable } from '@bonyad/ravand/table'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useMemo } from 'react'

import type { Locale } from '@/modules/Panel/i18n'

import { orderQuery } from '../../../../api'
import { getOrdersMessages, useOrdersMessages } from '../../../../messages'
import type { OrderItem } from '../../../../types'

const route = getRouteApi('/(app)/orders/$id/items')

const col = createAppColumnHelper<OrderItem>()

const getItemColumns = (locale: Locale) => {
  const t = getOrdersMessages(locale).fields
  return col.columns([
    col.accessor(
      (item) => (locale === 'en' ? (item.nameEn ?? item.name) : item.name),
      {
        id: 'name',
        header: t.itemName,
        cell: ({ cell }) => <cell.TextCell />,
        meta: { label: t.itemName, card: 'title' },
      },
    ),
    col.accessor('price', {
      header: t.unitPrice,
      cell: ({ cell }) => <cell.MoneyCell />,
    }),
    col.accessor('qty', {
      header: t.qty,
      cell: ({ cell }) => <cell.NumberCell />,
    }),
    col.accessor((item) => item.price * item.qty, {
      id: 'lineTotal',
      header: t.lineTotal,
      cell: ({ cell }) => <cell.MoneyCell />,
      meta: { label: t.lineTotal },
    }),
  ])
}

/** The items tab: an in-memory table (no URL state, no query) of the order's lines. */
export function OrderItemsTable() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const { locale, t } = useOrdersMessages()
  const columns = useMemo(() => getItemColumns(locale), [locale])
  const table = useAppTable({ columns, data: order.items })
  return (
    <table.AppTable>
      <table.DataTable emptyTitle={t.detail.itemsEmpty} />
    </table.AppTable>
  )
}
