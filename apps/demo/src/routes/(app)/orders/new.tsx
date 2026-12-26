import { createFileRoute } from '@tanstack/react-router'

import { nextOrderCodeQuery } from '@/modules/Orders/api'
import { OrderCreatePage } from '@/modules/Orders/modules/Create/Page'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/orders/new')({
  staticData: {
    get title() {
      return routeTitle('orderNew')
    },
    permission: 'orders.write',
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(nextOrderCodeQuery()),
  component: OrderCreatePage,
})
