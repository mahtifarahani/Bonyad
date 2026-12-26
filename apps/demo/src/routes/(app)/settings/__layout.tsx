import { IconSettings } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsLayout } from '@/modules/Settings/Layout'

export const Route = createFileRoute('/(app)/settings')({
  staticData: {
    get title() {
      return routeTitle('settings')
    },
    icon: IconSettings,
    permission: 'settings.read',
    menu: { order: 7 },
    hotkey: ['G', 'S'],
  },
  component: SettingsLayout,
})
