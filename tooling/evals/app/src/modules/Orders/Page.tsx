import { HotkeyKbd, ravandHotkeys } from '@bonyad/ravand/app'
import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout, useRememberList } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import { useHotkey } from '@tanstack/react-hotkeys'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { useMemo } from 'react'

import { ordersQuery } from './api'
import { BulkDeleteButton } from './components/BulkDeleteButton/BulkDeleteButton'
import { CreateOrderDialog } from './components/CreateOrderDialog/CreateOrderDialog'
import { OrderStatusStrip } from './components/OrderStatusStrip/OrderStatusStrip'
import { getOrderColumns } from './components/OrdersTable/columns'
import { useOrdersMessages } from './messages'
import { ordersSearchByLocale } from './schemas'
import type { Order, OrderStatus } from './types'

const route = getRouteApi('/(app)/orders/')

/** The offset list recipe: URL search → query → table, with filters, sort, paging and bulk delete. */
export function OrdersPage() {
  const can = useCan()
  const { locale, t } = useOrdersMessages()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  useRememberList('orders', search)
  const quickCreate = () => void showModal(CreateOrderDialog)
  // Ravand's shared «new» key (C): listed in `?` and the command palette.
  useHotkey(ravandHotkeys.create, quickCreate, {
    enabled: can('orders.write'),
    meta: { name: t.list.quickCreate },
  })
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const columns = useMemo(() => getOrderColumns(locale), [locale])
  const table = useAppTable({
    // Filter options from the server: useTableSearch(route, schema, { options: { assignee: labels } })
    ...useTableSearch(route, ordersSearchByLocale[locale]),
    columns,
    data: orders.data?.items ?? [],
    rowCount: orders.data?.total,
  })
  // The status strip sets the same `?status=` the filter bar does.
  const filterByStatus = (status?: OrderStatus) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        status: status && [status],
        page: undefined,
      }),
      replace: true,
    })

  return (
    <PageLayout
      description={t.list.description}
      actions={
        can('orders.write') && (
          <>
            <Button
              variant="outline"
              onClick={quickCreate}
              aria-keyshortcuts="C"
            >
              {t.list.quickCreate}
              <HotkeyKbd hotkey={ravandHotkeys.create} aria-hidden />
            </Button>
            <Link to="/orders/new" className={buttonVariants()}>
              <IconPlus data-icon="inline-start" />
              {t.list.newOrder}
            </Link>
          </>
        )
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <OrderStatusStrip
            counts={orders.data?.counts}
            status={search.status}
            onChange={filterByStatus}
          />
          <table.DataTableToolbar />
          <table.DataTableSelectionBar>
            {(rows: Order[], clear) => (
              <BulkDeleteButton orders={rows} onDone={clear} />
            )}
          </table.DataTableSelectionBar>
          <table.DataTable query={orders} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
