import { createFileRoute } from '@tanstack/react-router'

import { OrderEditPage } from '@/modules/Orders/modules/Detail/modules/Edit/Page'
import { routeTitle } from '@/modules/Panel/i18n'

// A tab only users who may edit see; guard() also denies the URL to the others.
export const Route = createFileRoute('/(app)/orders/$id/edit')({
  staticData: {
    get title() {
      return routeTitle('orderEdit')
    },
    tab: { order: 3 },
    hotkey: ['G', '3'],
    permission: 'orders.write',
  },
  component: OrderEditPage,
})
