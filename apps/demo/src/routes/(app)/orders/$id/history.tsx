import { createFileRoute } from '@tanstack/react-router'

import { OrderHistoryTab } from '@/modules/Orders/modules/Detail/components/OrderHistoryTab'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/orders/$id/history')({
  staticData: {
    get title() {
      return routeTitle('orderHistory')
    },
    tab: { order: 4 },
    hotkey: ['G', '4'],
  },
  component: OrderHistoryTab,
})
