import { createFileRoute } from '@tanstack/react-router'

import { CustomerSummary } from '@/modules/Customers/components/CustomerSummary/CustomerSummary'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/customers/$id/')({
  staticData: {
    get title() {
      return routeTitle('customerOverview')
    },
    tab: { order: 1 },
    hotkey: ['G', '1'],
  },
  component: CustomerSummary,
})
