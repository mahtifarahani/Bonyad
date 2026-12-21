import type { useSessionList } from '@/lib/use-session-list'

import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { faNumber } from '@/lib/fa'
import { groupSessions } from '@/lib/group-sessions'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { readPref, writePref } from '@/lib/prefs'
import { sessionActivity } from '@/lib/session-time'
import { useNow } from '@/lib/use-now'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'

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
      <div aria-busy="true">
        <span className="sr-only">در حال دریافت گفتگوها…</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex h-16 flex-col justify-center gap-2 border-b border-border px-4 py-3"
          >
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        ))}
      </div>
    )
  if (filtered.length === 0)
    return (
      <div data-testid="start-empty" className="pt-10">
        <EmptyState
          icon="circle-check"
          title="هنوز صفحه‌ای تأیید نشده است"
          description="پس از تأیید یک صفحه، اینجا نمایش داده می‌شود."
        />
      </div>
    )
  return (
    <>
      {groupSessions(shown, now).map((group) => (
        <div key={group.key}>
          <h2 className="px-4 pt-6 pb-2 text-xs font-medium text-muted-foreground">
            {group.label}
          </h2>
          {group.items.map((session) => (
            <button
              key={session.id}
              type="button"
              data-testid="start-row"
              data-session-id={session.id}
              onClick={() => navigate({ to: '/c/' + session.id })}
              className="flex min-h-16 w-full items-center gap-3 border-b border-border px-4 py-3 text-start hover:bg-muted active:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span className="min-w-0 flex-1">
                <span
                  dir="rtl"
                  className="block truncate text-sm font-medium text-foreground [text-align:right]"
                >
                  {displayTitle(session)}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {faNumber(session.turns)} نوبت <Dot /> آخرین اجرا:{' '}
                  {formatRunTime(sessionActivity(session))}
                </span>
              </span>
              {session.running && (
                <Badge className="h-[22px]">
                  <span
                    aria-hidden="true"
                    className="size-1.5 animate-pulse rounded-full bg-foreground motion-reduce:animate-none"
                  />
                  در حال کار
                </Badge>
              )}
              {session.approvedAt !== null && (
                <Badge variant="default" className="h-[22px]">
                  <Icon name="check" size={12} />
                  تأییدشده
                </Badge>
              )}
            </button>
          ))}
        </div>
      ))}
      {filtered.length > limit && (
        <div className="flex justify-center py-4">
          <Button variant="ghost" size="sm" onClick={onMore}>
            نمایش بیشتر
          </Button>
        </div>
      )}
    </>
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
      aria-label="گفتگوهای اخیر"
      className="mx-auto w-full max-w-3xl"
    >
      {status === 'error' ? (
        <EmptyState
          size="sm"
          tone="error"
          icon="circle-alert"
          title="گفتگوهای اخیر دریافت نشدند."
          action={{ label: 'تلاش دوباره', onClick: refresh }}
        />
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
        >
          <TabsList
            variant="line"
            aria-label="گفتگوهای اخیر"
            className="h-10 w-full justify-start gap-0 border-b border-border"
          >
            <TabsTrigger
              value="all"
              className="h-10 rounded-none px-4 font-normal text-muted-foreground hover:text-muted-foreground data-active:bg-transparent data-active:font-medium"
            >
              گفتگوها
            </TabsTrigger>
            <TabsTrigger
              value="approved"
              className="h-10 rounded-none px-4 font-normal text-muted-foreground hover:text-muted-foreground data-active:bg-transparent data-active:font-medium"
            >
              تأییدشده‌ها
            </TabsTrigger>
          </TabsList>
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
