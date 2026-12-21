import { createFileRoute } from '@tanstack/react-router'

import { SettingsSettingsPage } from '@/modules/Settings/SettingsPage'

export const Route = createFileRoute('/(app)/settings/')({
  staticData: { title: 'تنظیمات' },
  component: SettingsSettingsPage,
})
