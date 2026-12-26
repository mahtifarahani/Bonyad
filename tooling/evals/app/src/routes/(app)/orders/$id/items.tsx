import { createFileRoute } from '@tanstack/react-router'

import { OrderItemsTable } from '@/modules/Orders/modules/Detail/components/OrderItemsTable'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/orders/$id/items')({
  staticData: {
    get title() {
      return routeTitle('orderItems')
    },
    tab: { order: 2 },
    hotkey: ['G', '2'],
  },
  component: OrderItemsTable,
})
