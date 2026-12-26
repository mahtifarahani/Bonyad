import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { useCan } from '@bonyad/ravand/router'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Skeleton } from '@bonyad/ui/skeleton'
import { useQuery } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsQuery } from '../../api'
import { SecuritySettingsForm } from '../../components/SecuritySettingsForm'
import { settingsMessages } from '../../messages'
import { ActiveSessionsCard } from './components/ActiveSessionsCard'

export function SettingsSecurityPage() {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  const strings = useRavandStrings()
  const errors = useErrors()
  useDemoRole()
  const can = useCan()
  const readOnly = !can('settings.write')
  const settings = useQuery(settingsQuery())

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t.security}</CardTitle>
          <CardDescription>{t.securityDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          {settings.isPending && (
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          {settings.isError && (
            <Alert variant="destructive">
              <AlertTitle>{strings.errorTitle}</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-2">
                <p>{errors.toMessage(settings.error)}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void settings.refetch()}
                >
                  {t.retry}
                </Button>
              </AlertDescription>
            </Alert>
          )}
          {settings.data && (
            <SecuritySettingsForm
              settings={settings.data}
              readOnly={readOnly}
            />
          )}
        </CardContent>
      </Card>
      <ActiveSessionsCard readOnly={readOnly} />
    </div>
  )
}
