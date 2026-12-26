import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconPackage } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { OrdersPage } from '@/modules/Orders/Page'
import { ordersSearch } from '@/modules/Orders/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/orders/')({
  staticData: {
    get title() {
      return routeTitle('orders')
    },
    icon: IconPackage,
    menu: { order: 2 },
    hotkey: ['G', 'O'],
  },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersPage,
})
