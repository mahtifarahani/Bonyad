import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconUsers } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { CustomersListPage } from '@/modules/Customers/ListPage'
import { customersSearch } from '@/modules/Customers/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/customers/')({
  staticData: {
    get title() {
      return routeTitle('customers')
    },
    icon: IconUsers,
    menu: { order: 3 },
    hotkey: ['G', 'C'],
  },
  validateSearch: customersSearch,
  search: { middlewares: tableSearchMiddlewares(customersSearch) },
  component: CustomersListPage,
})
