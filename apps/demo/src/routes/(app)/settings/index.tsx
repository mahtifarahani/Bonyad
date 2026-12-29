import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { SettingsGeneralPage } from '@/modules/Settings/modules/General/Page'

export const Route = createFileRoute('/(app)/settings/')({
  staticData: {
    get title() {
      return routeTitle('settingsGeneral')
    },
    tab: {
      order: 1,
      get group() {
        return routeTitle('settingsGroupStore')
      },
    },
    hotkey: ['G', '1'],
  },
  component: SettingsGeneralPage,
})
