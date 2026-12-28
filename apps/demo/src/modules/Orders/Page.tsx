import { showModal } from '@bonyad/ravand/dialog'
import {
  CreateButton,
  PageLayout,
  useRememberList,
} from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@bonyad/ui/segmented-control'
import { IconLayoutKanban, IconTable } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { useMemo } from 'react'

import { ordersBoardQuery, ordersQuery } from './api'
import { BulkDeleteButton } from './components/BulkDeleteButton/BulkDeleteButton'
import { CreateOrderDialog } from './components/CreateOrderDialog/CreateOrderDialog'
import { OrderSavedViews } from './modules/SavedViews/components/OrderSavedViews'
import { OrdersBoard } from './components/OrdersBoard'
import { OrdersExportButton } from './components/OrdersExportButton'
import { OrderStatusStrip } from './components/OrderStatusStrip/OrderStatusStrip'
import { getOrderColumns } from './components/OrdersTable'
import { useOrdersMessages } from './messages'
import { ordersSearchByLocale, type OrderView } from './schemas'
import type { Order, OrderStatus } from './types'

const route = getRouteApi('/(app)/orders/')

/** The offset list recipe: URL search → query → table or board, with filters, sort, paging and bulk delete. */
export function OrdersPage() {
  const can = useCan()
  const { locale, t } = useOrdersMessages()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const view: OrderView = search.view ?? 'table'
  useRememberList('orders', search)
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
    enabled: view === 'table',
  })
  const boardOrders = useQuery({
    ...ordersBoardQuery(search),
    placeholderData: keepPreviousData,
    enabled: view === 'board',
  })
  const columns = useMemo(() => getOrderColumns(locale), [locale])
  const tableSearch = useTableSearch(route, ordersSearchByLocale[locale])
  const columnVisibility = useMemo(
    () =>
      Object.fromEntries(
        (search.cols?.split(',').filter(Boolean) ?? []).map((id) => [
          id,
          false,
        ]),
      ),
    [search.cols],
  )
  const table = useAppTable({
    // Choices from the server (a doctor): `doctorId: z.string().optional().meta({ label })` in schemas.ts,
    // without options, and here useTableSearch(route, schema, { options: { doctorId: names } }), where
    // names is { [id]: name } from a useQuery (undefined while it loads).
    ...tableSearch,
    state: {
      ...tableSearch.state,
      columnVisibility,
    },
    onColumnVisibilityChange: (updater) => {
      const next =
        typeof updater === 'function' ? updater(columnVisibility) : updater
      const hidden = Object.entries(next)
        .filter(([, visible]) => visible === false)
        .map(([id]) => id)
        .sort()
        .join(',')
      void navigate({
        search: (previous) => ({ ...previous, cols: hidden || undefined }),
        replace: true,
      })
    },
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
  const setView = (next: OrderView) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        view: next === 'table' ? undefined : next,
      }),
      replace: true,
    })

  const counts =
    view === 'board' ? boardOrders.data?.counts : orders.data?.counts

  return (
    <PageLayout
      description={t.list.description}
      actions={
        can('orders.write') && (
          <>
            <Button
              variant="outline"
              onClick={() => void showModal(CreateOrderDialog)}
            >
              {t.list.quickCreate}
            </Button>
            {/* The page's main action: C presses it too. */}
            <CreateButton render={<Link to="/orders/new" />}>
              {t.list.newOrder}
            </CreateButton>
          </>
        )
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <OrderStatusStrip
            counts={counts}
            status={search.status}
            onChange={filterByStatus}
          />
          {view === 'table' && (
            <OrderSavedViews
              search={search}
              onApply={(next) =>
                void navigate({
                  search: (previous) => ({ ...previous, ...next }),
                  replace: true,
                })
              }
            />
          )}
          <table.DataTableToolbar
            viewOptions={view === 'table'}
            actions={
              <>
                {view === 'table' && (
                  <OrdersExportButton
                    rows={orders.data?.items ?? []}
                    selected={table
                      .getSelectedRowModel()
                      .rows.map((row) => row.original)}
                    search={search}
                  />
                )}
                {/* Part of the toolbar, so it wraps with the other buttons and not beside them. */}
                <SegmentedControl
                  aria-label={t.list.viewMode}
                  value={view}
                  onValueChange={(next) => next && setView(next)}
                >
                  <SegmentedControlItem
                    value="table"
                    aria-label={t.list.tableView}
                  >
                    <IconTable />
                  </SegmentedControlItem>
                  <SegmentedControlItem
                    value="board"
                    aria-label={t.list.boardView}
                  >
                    <IconLayoutKanban />
                  </SegmentedControlItem>
                </SegmentedControl>
              </>
            }
          />
          {view === 'table' ? (
            <>
              <table.DataTableSelectionBar>
                {(rows: Order[], clear) => (
                  <BulkDeleteButton orders={rows} onDone={clear} />
                )}
              </table.DataTableSelectionBar>
              <table.DataTable query={orders} />
              <table.DataTablePagination />
            </>
          ) : (
            <OrdersBoard
              orders={boardOrders.data?.items ?? []}
              counts={boardOrders.data?.counts}
              sums={boardOrders.data?.sums}
              isPending={boardOrders.isPending}
              isError={boardOrders.isError}
              onRetry={() => void boardOrders.refetch()}
              activeStatuses={search.status}
            />
          )}
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
