import { IconLayoutDashboard } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/modules/Dashboard/Page'
import { dashboardSearch } from '@/modules/Dashboard/schemas'
import { routeTitle } from '@/modules/Panel/i18n'

export const Route = createFileRoute('/(app)/dashboard/')({
  staticData: {
    get title() {
      return routeTitle('dashboard')
    },
    icon: IconLayoutDashboard,
    permission: 'dashboard.read',
    menu: { order: 1 },
    hotkey: ['G', 'D'],
  },
  validateSearch: dashboardSearch,
  component: DashboardPage,
})
