import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { logsQuery } from './api'
import { logColumns } from './components/LogsTable/columns'
import { logsSearch } from './schemas'

const route = getRouteApi('/(app)/logs/')

/** The cursor list recipe: the same table, with the API's cursors driving previous / next. */
export function LogsListPage() {
  const search = route.useSearch()
  const logs = useQuery({
    ...logsQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, logsSearch),
    columns: logColumns,
    data: logs.data?.items ?? [],
  })
  return (
    <PageLayout description="رویدادهای سیستم، جدیدترین اول.">
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar viewOptions={false} />
          <table.DataTable query={logs} />
          <table.DataTablePagination
            cursors={{
              next: logs.data?.nextCursor,
              prev: logs.data?.prevCursor,
            }}
          />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
