import type { useSessionList } from '@/lib/use-session-list'

import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { Dot } from '@/components/Dot/Dot'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { formatNumber } from '@/lib/intl'
import { groupSessions } from '@/lib/group-sessions'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { readPref, writePref } from '@/lib/prefs'
import { sessionActivity } from '@/lib/session-time'
import { useNow } from '@/lib/use-now'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { cn } from 'tailwind-variants'
import { tx } from '@/lib/i18n'

function StartRows({
  status,
  filtered,
  shown,
  limit,
  onMore,
}: {
  status: ReturnType<typeof useSessionList>['status']
  filtered: ReturnType<typeof useSessionList>['visible']
  shown: ReturnType<typeof useSessionList>['visible']
  limit: number
  onMore(): void
}) {
  const navigate = useNavigate()
  const now = useNow()
  if (status === 'loading')
    return (
      <div
        aria-busy="true"
        className="divide-y divide-border/70 overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border"
      >
        <span className="sr-only">
          {tx('در حال دریافت گفتگوها…', 'Loading chats…')}
        </span>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex h-16 flex-col justify-center gap-2 px-4 py-3"
          >
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        ))}
      </div>
    )
  if (filtered.length === 0)
    return (
      <div
        data-testid="start-empty"
        className="rounded-xl bg-card shadow-sm ring-1 ring-border"
      >
        <EmptyState
          icon="circle-check"
          title={tx('هنوز صفحه‌ای تأیید نشده است', 'No page approved yet')}
          description={tx(
            'پس از تأیید یک صفحه، اینجا نمایش داده می‌شود.',
            'Once you approve a page, it shows up here.',
          )}
        />
      </div>
    )
  return (
    <div className="flex flex-col gap-5">
      {groupSessions(shown, now).map((group) => (
        <div key={group.key}>
          <h2 className="mb-2 px-1 text-xs font-medium text-muted-foreground">
            {group.label}
          </h2>
          <div className="divide-y divide-border/70 overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border">
            {group.items.map((session) => (
              <button
                key={session.id}
                type="button"
                data-testid="start-row"
                data-session-id={session.id}
                onClick={() => navigate({ to: '/c/' + session.id })}
                className="group flex min-h-16 w-full items-center gap-3 px-4 py-3 text-start transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-accent"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                    session.approvedAt !== null || session.running
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary',
                  )}
                >
                  <Icon
                    name={session.approvedAt !== null ? 'circle-check' : 'chat'}
                    size={18}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    dir="auto"
                    className="block truncate text-sm font-medium text-foreground text-start"
                  >
                    {displayTitle(session)}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {formatNumber(session.turns)}{' '}
                    {tx('نوبت', session.turns === 1 ? 'turn' : 'turns')} <Dot />{' '}
                    {tx('آخرین اجرا:', 'Last run:')}{' '}
                    {formatRunTime(sessionActivity(session))}
                  </span>
                </span>
                {session.running && (
                  <Badge variant="secondary" className="h-[22px]">
                    <span
                      aria-hidden="true"
                      className="size-1.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none"
                    />
                    {tx('در حال کار', 'Working')}
                  </Badge>
                )}
                {session.approvedAt !== null && (
                  <Badge variant="default" className="h-[22px]">
                    <Icon name="check" size={12} />
                    {tx('تأییدشده', 'Approved')}
                  </Badge>
                )}
                <Icon
                  name="chevron-start"
                  size={16}
                  className="text-muted-foreground/50 transition-colors group-hover:text-foreground"
                />
              </button>
            ))}
          </div>
        </div>
      ))}
      {filtered.length > limit && (
        <div className="flex justify-center pt-1">
          <Button variant="outline" size="sm" onClick={onMore}>
            {tx('نمایش بیشتر', 'Show more')}
          </Button>
        </div>
      )}
    </div>
  )
}

export function StartList({
  resource,
}: {
  resource: ReturnType<typeof useSessionList>
}) {
  const { visible: list, status, refresh } = resource
  const [tab, setTab] = useState(() =>
    readPref('sketch.start-tab') === 'approved' ? 'approved' : 'all',
  )
  const [limit, setLimit] = useState(20)
  const now = useNow()
  const filtered =
    tab === 'approved' ? list.filter((s) => s.approvedAt !== null) : list
  const groups = groupSessions(filtered, now)
  const shown = groups.flatMap((group) => group.items).slice(0, limit)

  if (status === 'ready' && list.length === 0) return null
  return (
    <section
      data-testid="start-list"
      aria-label={tx('گفتگوهای اخیر', 'Recent chats')}
      className="mx-auto w-full max-w-3xl"
    >
      {status === 'error' ? (
        <div className="rounded-xl bg-card shadow-sm ring-1 ring-border">
          <EmptyState
            size="sm"
            tone="error"
            icon="circle-alert"
            title={tx(
              'گفتگوهای اخیر دریافت نشدند.',
              'Could not load recent chats.',
            )}
            action={{ label: tx('تلاش دوباره', 'Try again'), onClick: refresh }}
          />
        </div>
      ) : (
        <Tabs
          data-testid="start-tabs"
          value={tab}
          onValueChange={(value) => {
            const next = value === 'approved' ? 'approved' : 'all'
            setTab(next)
            setLimit(20)
            writePref('sketch.start-tab', next)
          }}
          className="gap-5"
        >
          <div className="flex justify-center">
            <TabsList aria-label={tx('گفتگوهای اخیر', 'Recent chats')}>
              <TabsTrigger value="all" className="px-4">
                <Icon name="chat" size={14} />
                {tx('گفتگوها', 'Chats')}
              </TabsTrigger>
              <TabsTrigger value="approved" className="px-4">
                <Icon name="circle-check" size={14} />
                {tx('تأییدشده‌ها', 'Approved')}
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={tab}>
            <StartRows
              status={status}
              filtered={filtered}
              shown={shown}
              limit={limit}
              onMore={() => setLimit((value) => value + 20)}
            />
          </TabsContent>
        </Tabs>
      )}
    </section>
  )
}
