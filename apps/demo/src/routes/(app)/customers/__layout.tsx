import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'

// The customers section: its title heads every customers breadcrumb; its permission covers every page.
export const Route = createFileRoute('/(app)/customers')({
  staticData: {
    get title() {
      return routeTitle('customers')
    },
    permission: 'customers.read',
  },
})
