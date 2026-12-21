import { useMemo } from 'react'

import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { pick, useDemoLocale } from '@/modules/Panel/i18n'

import { logsQuery } from './api'
import { getLogColumns } from './components/LogsTable/columns'
import { logsSearchByLocale } from './schemas'

const route = getRouteApi('/(app)/logs/')

/** The cursor list recipe: the same table, with the API's cursors driving previous / next. */
export function LogsListPage() {
  const { locale } = useDemoLocale()
  const columns = useMemo(() => getLogColumns(locale), [locale])
  const search = route.useSearch()
  const logs = useQuery({
    ...logsQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, logsSearchByLocale[locale]),
    columns,
    data: logs.data?.items ?? [],
  })
  return (
    <PageLayout
      description={pick(locale, {
        fa: 'رویدادهای سیستم، جدیدترین اول.',
        en: 'System events, newest first.',
      })}
    >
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
