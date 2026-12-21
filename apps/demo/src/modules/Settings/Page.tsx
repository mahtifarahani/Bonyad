import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { IconInfoCircle } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsQuery } from './api'
import { GeneralSettingsForm } from './components/GeneralSettingsForm/GeneralSettingsForm'
import { NotificationSettingsForm } from './components/NotificationSettingsForm/NotificationSettingsForm'
import { SecuritySettingsForm } from './components/SecuritySettingsForm/SecuritySettingsForm'
import { settingsMessages } from './messages'

const sections = [
  ['general', GeneralSettingsForm],
  ['notifications', NotificationSettingsForm],
  ['security', SecuritySettingsForm],
] as const

export function SettingsPage() {
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale]
  const strings = useRavandStrings()
  const errors = useErrors()
  useDemoRole()
  const can = useCan()
  const readOnly = !can('settings.write')
  const settings = useQuery(settingsQuery())

  return (
    <PageLayout description={t.description}>
      <div className="flex max-w-3xl flex-col gap-4">
        {readOnly && (
          <Alert>
            <IconInfoCircle />
            <AlertTitle>{t.readOnly}</AlertTitle>
            <AlertDescription>{t.readOnlyHelp}</AlertDescription>
          </Alert>
        )}
        {settings.isPending && <output>{t.loading}</output>}
        {settings.isError && (
          <Alert variant="destructive">
            <AlertTitle>{strings.errorTitle}</AlertTitle>
            <AlertDescription>
              <p>{errors.toMessage(settings.error)}</p>
              <Button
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
          <Tabs defaultValue="general">
            <TabsList>
              {sections.map(([key]) => (
                <TabsTrigger key={key} value={key}>
                  {t[key]}
                </TabsTrigger>
              ))}
            </TabsList>
            {sections.map(([key, SettingsForm]) => (
              <TabsContent key={key} value={key} keepMounted>
                <Card>
                  <CardHeader>
                    <CardTitle>{t[key]}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <SettingsForm
                      settings={settings.data}
                      readOnly={readOnly}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </PageLayout>
  )
}
