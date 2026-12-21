import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconList } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { LogsListPage } from '@/modules/Logs/ListPage'
import { logsSearch } from '@/modules/Logs/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/logs/')({
  staticData: {
    get title() {
      return routeTitle('logs')
    },
    icon: IconList,
    permission: 'logs.read',
    menu: { order: 5 },
    hotkey: ['G', 'L'],
  },
  validateSearch: logsSearch,
  search: { middlewares: tableSearchMiddlewares(logsSearch) },
  component: LogsListPage,
})
