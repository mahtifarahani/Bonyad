import { useState } from 'react'

import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { ModalHotkeysScope } from '@bonyad/ravand/dialog'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import { Separator } from '@bonyad/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@bonyad/ui/sheet'
import { Skeleton } from '@bonyad/ui/skeleton'
import { IconCheck, IconCopy, IconExternalLink } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { logDetailQuery } from '../../api'
import {
  LOG_LEVEL_COLORS,
  LOG_LEVEL_LABELS_BY_LOCALE,
  LOG_SOURCE_LABELS_BY_LOCALE,
} from '../../constants'
import { getLogsMessages } from '../../messages'
import type { LogRecord } from '../../types'
import { RequestTrace } from '../RequestTrace'

export interface LogDetailSheetProps {
  eventId: number | undefined
  initialLog?: LogRecord
  onClose: () => void
}

export function LogDetailSheet({
  eventId,
  initialLog,
  onClose,
}: LogDetailSheetProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = getLogsMessages(locale).sheet
  const [copyStatus, setCopyStatus] = useState<'copied' | 'copyFailed'>()

  const detail = useQuery({
    ...logDetailQuery(eventId ?? 0),
    enabled: eventId !== undefined && !initialLog,
  })
  const log = initialLog ?? (eventId !== undefined ? detail.data : undefined)

  const jsonText = log ? JSON.stringify(log.payload, null, 2) : ''

  async function copyPayload() {
    if (!jsonText) return
    try {
      await navigator.clipboard.writeText(jsonText)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('copyFailed')
    }
  }

  return (
    <Sheet
      open={eventId !== undefined}
      onOpenChange={(open) => {
        if (!open) {
          setCopyStatus(undefined)
          onClose()
        }
      }}
    >
      <SheetContent className="w-full sm:max-w-lg">
        <ModalHotkeysScope>
          <SheetHeader className="border-b pb-4">
            <SheetTitle>
              {eventId !== undefined
                ? t.title(strings.formatNumber(eventId))
                : ''}
            </SheetTitle>
            {log && (
              <SheetDescription>
                {locale === 'en' ? log.messageEn : log.message}
              </SheetDescription>
            )}
          </SheetHeader>

          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-5 p-4">
              {eventId !== undefined && !log && detail.isPending && (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-6 w-28" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-44 w-full" />
                </div>
              )}

              {detail.isError && !log && (
                <Alert variant="destructive">
                  <AlertTitle>{strings.errorTitle}</AlertTitle>
                  <AlertDescription className="flex flex-col items-start gap-2">
                    <p>{errors.toMessage(detail.error)}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void detail.refetch()}
                    >
                      {t.retry}
                    </Button>
                  </AlertDescription>
                </Alert>
              )}

              {log && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="secondary"
                      color={LOG_LEVEL_COLORS[log.level]}
                    >
                      {LOG_LEVEL_LABELS_BY_LOCALE[locale][log.level]}
                    </Badge>
                    <Badge variant="outline">
                      {LOG_SOURCE_LABELS_BY_LOCALE[locale][log.source]}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-muted/30 p-3.5 text-sm">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.actor}
                      </dt>
                      <dd className="font-medium">
                        {locale === 'en' ? log.actorEn : log.actor}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.source}
                      </dt>
                      <dd className="font-medium">
                        {LOG_SOURCE_LABELS_BY_LOCALE[locale][log.source]}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.time}
                      </dt>
                      <dd className="tabular-nums">
                        {strings.formatDate(log.createdAt, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.duration}
                      </dt>
                      <dd className="tabular-nums">
                        {t.ms(strings.formatNumber(log.durationMs))}
                      </dd>
                    </div>
                    <div className="col-span-2 flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">
                        {t.requestId}
                      </dt>
                      <dd>
                        <code dir="ltr" className="text-xs text-foreground">
                          {log.requestId}
                        </code>
                      </dd>
                    </div>
                    {log.orderId && log.orderCode && (
                      <div className="col-span-2 flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          {t.relatedOrder}
                        </dt>
                        <dd>
                          <Button
                            variant="outline"
                            size="sm"
                            render={
                              <Link
                                to="/orders/$id"
                                params={{ id: log.orderId }}
                              />
                            }
                          >
                            <span dir="ltr">{log.orderCode}</span>
                            <IconExternalLink data-icon="inline-end" />
                          </Button>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <RequestTrace trace={log.trace} />

                  <Separator />

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-medium">{t.payload}</h3>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void copyPayload()}
                      >
                        {copyStatus === 'copied' ? (
                          <IconCheck data-icon="inline-start" />
                        ) : (
                          <IconCopy data-icon="inline-start" />
                        )}
                        {copyStatus === 'copied' ? t.copied : t.copy}
                      </Button>
                    </div>
                    <pre
                      dir="ltr"
                      className="overflow-x-auto rounded-xl border bg-muted/60 p-3 text-start font-mono text-xs leading-relaxed text-foreground"
                    >
                      <code>{jsonText}</code>
                    </pre>
                    {copyStatus === 'copyFailed' && (
                      <output className="text-xs text-destructive">
                        {t.copyFailed}
                      </output>
                    )}
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </ModalHotkeysScope>
      </SheetContent>
    </Sheet>
  )
}
