import { createFileRoute } from '@tanstack/react-router'
import { routeTitle } from '@/modules/Panel/i18n'

// The orders section: its title heads every orders breadcrumb; its permission covers every page.
export const Route = createFileRoute('/(app)/orders')({
  staticData: {
    get title() {
      return routeTitle('orders')
    },
    permission: 'orders.read',
  },
})
