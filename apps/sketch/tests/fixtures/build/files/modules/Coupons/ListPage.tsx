import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { couponsQuery } from './api'
import { couponColumns } from './components/CouponsTable/columns'
import { couponsSearch } from './schemas'

const route = getRouteApi('/(app)/coupons')

export function CouponsListPage() {
  const search = route.useSearch()
  const coupons = useQuery({
    ...couponsQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, couponsSearch),
    columns: couponColumns,
    data: coupons.data?.items ?? [],
    rowCount: coupons.data?.total,
  })
  return (
    <PageLayout description="کدهای تخفیف فروشگاه.">
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTable query={coupons} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
