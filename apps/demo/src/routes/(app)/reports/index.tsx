import { IconChartBar } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { ReportsPage } from '@/modules/Reports/Page'
import { reportsSearch } from '@/modules/Reports/schemas'

// Manager and viewer roles lack `reports.read`: hidden from the menu, and guard() denies the URL.
// Switching to Super Admin in the header unlocks this executive analytics page.
export const Route = createFileRoute('/(app)/reports/')({
  staticData: {
    get title() {
      return routeTitle('reports')
    },
    icon: IconChartBar,
    permission: 'reports.read',
    menu: { order: 6 },
    hotkey: ['G', 'R'],
  },
  validateSearch: reportsSearch,
  component: ReportsPage,
})
