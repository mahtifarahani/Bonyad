import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { ordersQuery } from './api'
import { BulkDeleteButton } from './components/BulkDeleteButton/BulkDeleteButton'
import { CreateOrderDialog } from './components/CreateOrderDialog/CreateOrderDialog'
import { orderColumns } from './components/OrdersTable/columns'
import { ordersSearch } from './schemas'
import type { Order } from './types'

const route = getRouteApi('/(app)/orders/')

/** The offset list recipe: URL search → query → table, with filters, sort, paging and bulk delete. */
export function OrdersListPage() {
  const can = useCan()
  const search = route.useSearch()
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, ordersSearch),
    columns: orderColumns,
    data: orders.data?.items ?? [],
    rowCount: orders.data?.total,
  })

  return (
    <PageLayout
      description="سفارش‌های ثبت‌شده در پنل."
      actions={
        can('orders.write') && (
          <>
            <Button
              variant="outline"
              onClick={() => void showModal(CreateOrderDialog)}
            >
              ثبت سریع
            </Button>
            <Link to="/orders/new" className={buttonVariants()}>
              <IconPlus data-icon="inline-start" />
              سفارش جدید
            </Link>
          </>
        )
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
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
