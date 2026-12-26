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
import { GeneralSettingsForm } from '../../components/GeneralSettingsForm'
import { settingsMessages } from '../../messages'

export function SettingsGeneralPage() {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  const strings = useRavandStrings()
  const errors = useErrors()
  useDemoRole()
  const can = useCan()
  const readOnly = !can('settings.write')
  const settings = useQuery(settingsQuery())

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.general}</CardTitle>
        <CardDescription>{t.generalDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        {settings.isPending && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
            <Skeleton className="h-12 w-full" />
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
          <GeneralSettingsForm settings={settings.data} readOnly={readOnly} />
        )}
      </CardContent>
    </Card>
  )
}
