import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { ConfirmButton } from '@bonyad/ravand/dialog'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@bonyad/ui/item'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  IconDeviceDesktop,
  IconDeviceLaptop,
  IconDeviceMobile,
  IconLogout,
} from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { activeSessionsQuery, revokeSession } from '../../../../api'
import { settingsMessages } from '../../../../messages'
import type { ActiveSession } from '../../../../types'

function SessionIcon({ device }: { device: string }) {
  if (/iPhone|iOS|Android/i.test(device)) return <IconDeviceMobile />
  if (/MacBook/i.test(device)) return <IconDeviceLaptop />
  return <IconDeviceDesktop />
}

export function ActiveSessionsCard({ readOnly }: { readOnly: boolean }) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = settingsMessages[locale]
  const sessions = useQuery(activeSessionsQuery())
  const revoke = useMutation(revokeSession())

  const renderItem = (session: ActiveSession) => {
    const device = locale === 'en' ? session.deviceEn : session.deviceFa
    const location = locale === 'en' ? session.locationEn : session.locationFa
    return (
      <Item key={session.id} render={<li />} variant="outline" size="sm">
        <ItemMedia
          variant="icon"
          className="size-9 rounded-lg bg-muted text-muted-foreground"
        >
          <SessionIcon device={session.deviceEn} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <span>{device}</span>
            {session.current && (
              <Badge variant="secondary" color="success">
                {t.currentSession}
              </Badge>
            )}
          </ItemTitle>
          <ItemDescription>
            <span>{session.browser}</span>
            {' · '}
            <span>{location}</span>
            {' · '}
            <code dir="ltr" className="text-xs">
              {session.ip}
            </code>
            {' · '}
            <span className="tabular-nums">
              {t.lastActive}:{' '}
              {strings.formatDate(session.lastActiveAt, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
          </ItemDescription>
        </ItemContent>
        {!session.current && !readOnly && (
          <ItemActions>
            <ConfirmButton
              variant="outline"
              size="sm"
              color="destructive"
              aria-label={`${t.revokeSession}: ${device}`}
              title={t.revokeSessionTitle}
              description={t.revokeSessionDesc(device)}
              confirmLabel={t.revokeSession}
              confirmVariant="destructive"
              onConfirm={() => revoke.mutateAsync(session.id)}
            >
              <IconLogout data-icon="inline-start" />
              {t.revokeSession}
            </ConfirmButton>
          </ItemActions>
        )}
      </Item>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.sessionsTitle}</CardTitle>
        <CardDescription>{t.sessionsDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.isPending && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        )}
        {sessions.isError && (
          <Alert variant="destructive">
            <AlertTitle>{strings.errorTitle}</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <p>{errors.toMessage(sessions.error)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void sessions.refetch()}
              >
                {t.retry}
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {sessions.data && (
          <ItemGroup>{sessions.data.map(renderItem)}</ItemGroup>
        )}
      </CardContent>
    </Card>
  )
}
