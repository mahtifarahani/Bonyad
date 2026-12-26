import { TabLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { IconInfoCircle } from '@tabler/icons-react'
import { Outlet, useLocation } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from './messages'

/**
 * Settings layout: TabLayout over the five tab routes. One width for every tab and the notice below
 * the tabs, so the header and the tabs stay in place when the tab changes.
 */
export function SettingsLayout() {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  useDemoRole()
  const can = useCan()
  const { pathname } = useLocation()

  const isTeamOrRoles =
    pathname.endsWith('/team') || pathname.endsWith('/roles')
  const readOnly = isTeamOrRoles ? !can('team.write') : !can('settings.write')

  return (
    <TabLayout description={t.description} width="wide">
      {readOnly && (
        <Alert>
          <IconInfoCircle />
          <AlertTitle>{t.readOnly}</AlertTitle>
          <AlertDescription>
            {isTeamOrRoles ? t.teamReadOnlyHelp : t.readOnlyHelp}
          </AlertDescription>
        </Alert>
      )}
      <Outlet />
    </TabLayout>
  )
}
