import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsSecurityPage } from '@/modules/Settings/modules/Security/Page'

export const Route = createFileRoute('/(app)/settings/security')({
  staticData: {
    get title() {
      return routeTitle('settingsSecurity')
    },
    tab: {
      order: 3,
      get group() {
        return routeTitle('settingsGroupAccess')
      },
    },
    hotkey: ['G', '3'],
  },
  component: SettingsSecurityPage,
})
