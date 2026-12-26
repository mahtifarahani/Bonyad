import { useMemo } from 'react'

import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { logsQuery } from './api'
import { LogDetailSheet } from './components/LogDetailSheet'
import { getLogColumns } from './components/LogsTable/columns'
import { getLogsMessages } from './messages'
import { logsSearchByLocale } from './schemas'

const route = getRouteApi('/(app)/logs/')

/** Cursor-paginated system logs with search, level, source, date-range filters, and a detail sheet in the URL. */
export function LogsPage() {
  const { locale } = useDemoLocale()
  const t = getLogsMessages(locale)
  const columns = useMemo(() => getLogColumns(locale), [locale])
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const logs = useQuery({
    ...logsQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, logsSearchByLocale[locale]),
    columns,
    data: logs.data?.items ?? [],
  })

  const activeLog =
    search.event !== undefined
      ? logs.data?.items.find((item) => item.id === search.event)
      : undefined

  return (
    <PageLayout description={t.description}>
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
      <LogDetailSheet
        eventId={search.event}
        initialLog={activeLog}
        onClose={() =>
          void navigate({
            search: (prev) => ({ ...prev, event: undefined }),
            replace: true,
          })
        }
      />
    </PageLayout>
  )
}
