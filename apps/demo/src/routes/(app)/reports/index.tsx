import { IconChartBar } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { ReportsPage } from '@/modules/Reports/Page'

// The demo user lacks `reports.read`: hidden from the menu, and guard() denies the URL.
export const Route = createFileRoute('/(app)/reports/')({
  staticData: {
    title: 'گزارش‌ها',
    icon: IconChartBar,
    permission: 'reports.read',
    menu: { order: 3 },
  },
  component: ReportsPage,
})
