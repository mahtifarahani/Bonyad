import { createFileRoute } from '@tanstack/react-router'

import { CustomerOrders } from '@/modules/Customers/modules/Detail/components/CustomerOrders'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/customers/$id/orders')({
  staticData: {
    get title() {
      return routeTitle('customerOrders')
    },
    tab: { order: 2 },
    hotkey: ['G', '2'],
  },
  component: CustomerOrders,
})
