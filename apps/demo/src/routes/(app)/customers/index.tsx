import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconUsers } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { CustomersPage } from '@/modules/Customers/Page'
import { customersSearch } from '@/modules/Customers/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/customers/')({
  staticData: {
    get title() {
      return routeTitle('customers')
    },
    icon: IconUsers,
    menu: {
      order: 3,
      // The phone's bottom bar has room for about eight letters.
      get shortTitle() {
        return routeTitle('customersShort')
      },
    },
    hotkey: ['G', 'C'],
  },
  validateSearch: customersSearch,
  search: { middlewares: tableSearchMiddlewares(customersSearch) },
  component: CustomersPage,
})
