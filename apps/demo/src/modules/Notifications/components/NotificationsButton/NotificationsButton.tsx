import { useState } from 'react'

import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { ModalHotkeysScope } from '@bonyad/ravand/dialog'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@bonyad/ui/sheet'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  IconBell,
  IconBellCheck,
  IconCheck,
  IconChecks,
  IconPackage,
  IconReceiptRefund,
  IconShoppingBag,
} from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import type { ToolbarSheetProps } from '@/modules/Panel/components/PanelToolbar/types'
import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  markAllNotificationsRead,
  markNotificationRead,
  notificationsQuery,
} from '../../api'
import { getNotificationsMessages } from '../../messages'
import type {
  NotificationDayGroup,
  NotificationItem,
  NotificationKind,
} from '../../types'

const GROUPS: readonly NotificationDayGroup[] = [
  'today',
  'yesterday',
  'earlier',
]

function KindIcon({ kind }: { kind: NotificationKind }) {
  switch (kind) {
    case 'order':
      return <IconShoppingBag className="size-4" aria-hidden />
    case 'return':
      return <IconReceiptRefund className="size-4" aria-hidden />
    case 'product':
      return <IconPackage className="size-4" aria-hidden />
  }
}

/** Header bell button with unread badge that opens a Sheet grouped by day (drawer on phones). */
export function NotificationsButton({ open, onOpenChange }: ToolbarSheetProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = getNotificationsMessages(locale)
  const navigate = useNavigate()

  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const query = useQuery(notificationsQuery())
  const markOne = useMutation(markNotificationRead())
  const markAll = useMutation(markAllNotificationsRead())

  const items = query.data?.items ?? []
  const unreadCount = query.data?.unreadCount ?? 0
  const visible =
    filter === 'unread' ? items.filter((item) => !item.read) : items

  const buttonLabel =
    unreadCount > 0
      ? t.buttonLabelUnread(strings.formatNumber(unreadCount))
      : t.buttonLabel

  function openTarget(item: NotificationItem) {
    if (!item.read) markOne.mutate(item.id)
    onOpenChange(false)
    if (item.target.type === 'order') {
      void navigate({ to: '/orders/$id', params: { id: item.target.id } })
    } else if (item.target.type === 'return') {
      void navigate({ to: '/returns', search: { id: item.target.id } })
    } else {
      void navigate({ to: '/products', search: { q: item.target.query } })
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="relative size-9 max-md:hidden"
            title={buttonLabel}
          >
            <IconBell className="size-4" aria-hidden />
            <span className="sr-only">{buttonLabel}</span>
            {unreadCount > 0 && (
              <span
                aria-hidden
                className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums"
              >
                {strings.formatNumber(unreadCount)}
              </span>
            )}
          </Button>
        }
      />

      <SheetContent className="w-full sm:max-w-md">
        <ModalHotkeysScope>
          <SheetHeader className="pb-0">
            <div className="flex items-center gap-2">
              <SheetTitle>{t.title}</SheetTitle>
              {unreadCount > 0 && (
                <Badge variant="secondary" color="primary" className="h-5 px-2">
                  {strings.formatNumber(unreadCount)}
                </Badge>
              )}
            </div>
            <SheetDescription>{t.description}</SheetDescription>
          </SheetHeader>
          <div className="flex items-center justify-between gap-2 border-b px-4 pb-3">
            <Tabs
              value={filter}
              onValueChange={(value) => setFilter(value as 'all' | 'unread')}
            >
              <TabsList className="h-8" aria-label={t.filterLabel}>
                <TabsTrigger value="all" className="px-3 text-xs">
                  {t.filterAll}
                </TabsTrigger>
                <TabsTrigger value="unread" className="px-3 text-xs">
                  {t.filterUnread}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {unreadCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={markAll.isPending}
                onClick={() => markAll.mutate()}
              >
                <IconChecks data-icon="inline-start" />
                {t.markAllRead}
              </Button>
            )}
          </div>

          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-4 p-4">
              {query.isPending && (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-20 w-full rounded-xl" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                </div>
              )}

              {query.isError && (
                <Alert variant="destructive">
                  <AlertTitle>{strings.errorTitle}</AlertTitle>
                  <AlertDescription className="flex flex-col items-start gap-2">
                    <p>{errors.toMessage(query.error)}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void query.refetch()}
                    >
                      {t.retry}
                    </Button>
                  </AlertDescription>
                </Alert>
              )}

              {!query.isPending && !query.isError && visible.length === 0 && (
                <Empty className="py-12">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <IconBellCheck className="text-success" />
                    </EmptyMedia>
                    <EmptyTitle>
                      {filter === 'unread'
                        ? t.emptyUnreadTitle
                        : t.emptyAllTitle}
                    </EmptyTitle>
                    <EmptyDescription>
                      {filter === 'unread' ? t.emptyUnreadDesc : t.emptyAllDesc}
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}

              {!query.isPending &&
                !query.isError &&
                GROUPS.map((groupKey) => {
                  const groupItems = visible.filter(
                    (item) => item.group === groupKey,
                  )
                  if (groupItems.length === 0) return null
                  return (
                    <section key={groupKey} className="flex flex-col gap-2">
                      <h3 className="px-1 text-xs font-semibold text-muted-foreground">
                        {t.groups[groupKey]}
                      </h3>
                      <div className="flex flex-col gap-1.5">
                        {groupItems.map((item) => {
                          const title =
                            locale === 'en' ? item.titleEn : item.titleFa
                          const body =
                            locale === 'en' ? item.bodyEn : item.bodyFa
                          return (
                            <div
                              key={item.id}
                              className={cn(
                                'group flex items-start gap-2 rounded-xl border p-3 transition-colors',
                                item.read
                                  ? 'border-border/60 bg-card hover:bg-muted/40'
                                  : 'border-primary/30 bg-primary/5 hover:bg-primary/8',
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => openTarget(item)}
                                className="flex min-w-0 flex-1 items-start gap-3 text-start outline-none focus-visible:underline"
                              >
                                <span
                                  className={cn(
                                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                                    item.kind === 'product'
                                      ? 'bg-warning-soft/25 text-warning-text'
                                      : item.kind === 'return'
                                        ? 'bg-info-soft/25 text-info-text'
                                        : 'bg-primary/15 text-primary',
                                  )}
                                >
                                  <KindIcon kind={item.kind} />
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                                    {!item.read && (
                                      <span
                                        aria-hidden
                                        className="size-2 shrink-0 rounded-full bg-primary"
                                      />
                                    )}
                                    <span className="truncate">{title}</span>
                                  </span>
                                  <span className="line-clamp-2 text-xs text-muted-foreground">
                                    {body}
                                  </span>
                                  <span className="pt-0.5 text-[11px] text-muted-foreground tabular-nums">
                                    {strings.formatDate(item.createdAt, {
                                      dateStyle: 'medium',
                                      timeStyle: 'short',
                                    })}
                                  </span>
                                </span>
                              </button>
                              {!item.read && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  aria-label={t.markOneReadItem(title)}
                                  title={t.markOneRead}
                                  onClick={() => markOne.mutate(item.id)}
                                >
                                  <IconCheck className="size-3.5" />
                                </Button>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </section>
                  )
                })}
            </div>
          </ScrollArea>
        </ModalHotkeysScope>
      </SheetContent>
    </Sheet>
  )
}
