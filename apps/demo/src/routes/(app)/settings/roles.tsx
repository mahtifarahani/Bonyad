import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsRolesPage } from '@/modules/Settings/modules/Roles/Page'

export const Route = createFileRoute('/(app)/settings/roles')({
  staticData: {
    get title() {
      return routeTitle('settingsRoles')
    },
    permission: 'team.read',
    tab: {
      order: 5,
      get group() {
        return routeTitle('settingsGroupAccess')
      },
    },
    hotkey: ['G', '5'],
  },
  component: SettingsRolesPage,
})
