import { createFileRoute } from '@tanstack/react-router'

import { OrderSummary } from '@/modules/Orders/modules/Detail/components/OrderSummary'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/orders/$id/')({
  staticData: {
    get title() {
      return routeTitle('orderSummary')
    },
    tab: { order: 1 },
    hotkey: ['G', '1'],
  },
  component: OrderSummary,
})
