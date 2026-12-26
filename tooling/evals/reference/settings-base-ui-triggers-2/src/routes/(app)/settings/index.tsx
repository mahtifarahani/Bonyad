import { createFileRoute } from '@tanstack/react-router'

import { SettingsPage } from '@/modules/Settings/Page'

export const Route = createFileRoute('/(app)/settings/')({
  staticData: { title: 'تنظیمات' },
  component: SettingsPage,
})
