import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconPackage } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { OrdersListPage } from '@/modules/Orders/ListPage'
import { ordersSearch } from '@/modules/Orders/schemas'

export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersListPage,
})
