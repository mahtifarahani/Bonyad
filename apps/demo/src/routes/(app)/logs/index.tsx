import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconList } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { LogsListPage } from '@/modules/Logs/ListPage'
import { logsSearch } from '@/modules/Logs/schemas'

export const Route = createFileRoute('/(app)/logs/')({
  staticData: {
    title: 'لاگ‌ها',
    icon: IconList,
    permission: 'logs.read',
    menu: { order: 2 },
  },
  validateSearch: logsSearch,
  search: { middlewares: tableSearchMiddlewares(logsSearch) },
  component: LogsListPage,
})
