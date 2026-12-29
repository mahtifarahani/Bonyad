import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsTeamPage } from '@/modules/Settings/modules/Team/Page'

export const Route = createFileRoute('/(app)/settings/team')({
  staticData: {
    get title() {
      return routeTitle('settingsTeam')
    },
    permission: 'team.read',
    tab: {
      order: 4,
      get group() {
        return routeTitle('settingsGroupAccess')
      },
    },
    hotkey: ['G', '4'],
  },
  component: SettingsTeamPage,
})
