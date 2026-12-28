import { HotkeyKbd, useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { Truncate } from '@bonyad/ui/truncate'
import { IconCircleCheck, IconClock, IconInbox } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { RETURN_STATUS_COLORS, RETURN_STATUS_LABELS } from '../../constants'
import { getReturnsMessages } from '../../messages'
import type { ReturnRequest } from '../../types'
import { formatWaitDuration } from '../../utils/waitTime'

export interface ReturnQueuePaneProps {
  tab: 'queue' | 'done'
  onTabChange: (tab: 'queue' | 'done') => void
  counts?: { queue: number; done: number }
  items: ReturnRequest[]
  selectedId?: string
  onSelect: (id: string) => void
  isPending: boolean
  isError: boolean
  error: unknown
  onRetry: () => void
}

export function ReturnQueuePane({
  tab,
  onTabChange,
  counts,
  items,
  selectedId,
  onSelect,
  isPending,
  isError,
  error,
  onRetry,
}: ReturnQueuePaneProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = getReturnsMessages(locale)

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="flex flex-col gap-2.5 border-b p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">{t.queue.title}</h2>
            {tab === 'queue' && (
              <span className="text-xs text-muted-foreground">
                {t.queue.oldestFirst}
              </span>
            )}
          </div>
          <div className="hidden items-center gap-1 md:flex" aria-hidden>
            <HotkeyKbd hotkey="J" />
            <HotkeyKbd hotkey="K" />
          </div>
        </div>
        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as 'queue' | 'done')}
        >
          <TabsList
            aria-label={t.queue.title}
            className="grid w-full grid-cols-2"
          >
            <TabsTrigger value="queue" className="gap-1.5">
              <span>{t.tabs.queue}</span>
              {counts && (
                <Badge
                  variant="secondary"
                  color={counts.queue > 0 ? 'warning' : undefined}
                  className="h-5 px-1.5 text-[11px]"
                >
                  {strings.formatNumber(counts.queue)}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="done" className="gap-1.5">
              <span>{t.tabs.done}</span>
              {counts && (
                <Badge variant="outline" className="h-5 px-1.5 text-[11px]">
                  {strings.formatNumber(counts.done)}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-1.5 p-2">
          {isPending && (
            <div className="flex flex-col gap-2 p-1">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          )}

          {isError && (
            <div className="p-2">
              <Alert variant="destructive">
                <AlertTitle>{strings.errorTitle}</AlertTitle>
                <AlertDescription className="flex flex-col items-start gap-2">
                  <p>{errors.toMessage(error)}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                  >
                    {t.queue.retry}
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {!isPending && !isError && items.length === 0 && (
            <Empty className="px-4 py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {tab === 'queue' ? (
                    <IconCircleCheck className="text-success" />
                  ) : (
                    <IconInbox />
                  )}
                </EmptyMedia>
                <EmptyTitle>
                  {tab === 'queue'
                    ? t.queue.emptyTitle
                    : t.queue.doneEmptyTitle}
                </EmptyTitle>
                <EmptyDescription>
                  {tab === 'queue' ? t.queue.emptyDesc : t.queue.doneEmptyDesc}
                </EmptyDescription>
              </EmptyHeader>
              {tab === 'queue' && (
                <EmptyContent>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onTabChange('done')}
                  >
                    {t.queue.viewDone}
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          )}

          {items.map((item) => {
            const active = item.id === selectedId
            const wait = formatWaitDuration(
              item.createdAt,
              locale,
              strings.formatNumber,
            )
            const product =
              locale === 'en' ? item.productNameEn : item.productName
            const customer =
              locale === 'en' ? item.customerNameEn : item.customerName
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => onSelect(item.id)}
                className={cn(
                  'flex w-full flex-col gap-1.5 rounded-xl border p-3 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'border-primary/40 bg-primary/6 shadow-xs'
                    : 'border-transparent bg-transparent hover:bg-muted/60',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-semibold text-foreground"
                  >
                    {item.code}
                  </span>
                  {item.status === 'pending' ? (
                    <Badge
                      variant="secondary"
                      color={wait.isOverdue ? 'warning' : undefined}
                      className="h-5 gap-1 px-2 text-[11px]"
                    >
                      <IconClock className="size-3" aria-hidden />
                      {wait.label}
                    </Badge>
                  ) : (
                    <Badge
                      variant="secondary"
                      color={RETURN_STATUS_COLORS[item.status]}
                      className="h-5 px-2 text-[11px]"
                    >
                      {RETURN_STATUS_LABELS[locale][item.status]}
                    </Badge>
                  )}
                </div>
                <div className="min-w-0 text-sm font-medium text-foreground">
                  <Truncate>{product}</Truncate>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="truncate">{customer}</span>
                  <span className="shrink-0 font-medium text-foreground tabular-nums">
                    {strings.formatMoney(item.amount)}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
