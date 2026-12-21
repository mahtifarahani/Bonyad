import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from '@tanstack/react-router'

import { groupSessions } from '@/lib/group-sessions'
import { displayTitle } from '@/lib/labels'
import { matchesQuery } from '@/lib/search'
import { formatShortcut, SHORTCUTS } from '@/lib/shortcuts'
import { useNow } from '@/lib/use-now'
import { useSessionList } from '@/lib/use-session-list'
import { cn } from 'tailwind-variants'
import { Button } from '@bonyad/ui/button'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { Kbd } from '@bonyad/ui/kbd'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
} from '@bonyad/ui/sidebar'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { useFrame } from './frame'
import { FADE, RailButton } from './RailButton'
import { SessionRow } from './SessionRow'
import { SettingsMenu } from './SettingsMenu'

export function AppSidebar({ newChat }: { newChat(): void }) {
  const { sidebarOpen, sidebarListMounted, setSidebarOpen } = useFrame()
  const { visible, status, refresh } = useSessionList()
  const id = useParams({ strict: false }).id
  const pathname = useLocation({ select: (location) => location.pathname })
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const now = useNow()
  const input = useRef<HTMLInputElement>(null)
  const focusSearch = useRef(false)
  useEffect(() => {
    if (sidebarOpen && focusSearch.current) {
      input.current?.focus()
      focusSearch.current = false
    }
  }, [sidebarOpen])
  const groups = groupSessions(
    visible.filter((s) => matchesQuery(displayTitle(s), query)),
    now,
  )
  return (
    <nav aria-label="نوار کناری">
      <Sidebar
        side="right"
        collapsible="icon"
        dir="rtl"
        data-testid="sidebar"
        data-state={sidebarOpen ? 'expanded' : 'collapsed'}
        className="border-0!"
      >
        <SidebarHeader className="h-12 flex-row items-center gap-0 px-2 py-0">
          <IconButton
            tooltipSide="inline-end"
            className="size-9"
            icon="panel-start"
            iconSize={18}
            shortcut={formatShortcut(SHORTCUTS.sidebar)}
            label={sidebarOpen ? 'جمع کردن لیست' : 'باز کردن لیست'}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          />
          <span
            data-sidebar-fade
            className={cn('ms-2 text-sm font-semibold whitespace-nowrap', FADE)}
          >
            اسکچ
          </span>
        </SidebarHeader>
        <div className="flex flex-col gap-0.5 px-2">
          <Tooltip disabled={sidebarOpen}>
            <TooltipTrigger
              render={
                <RailButton icon="new-chat" onClick={newChat}>
                  گفتگوی تازه
                </RailButton>
              }
            />
            <TooltipContent side="inline-end">
              گفتگوی تازه
              {formatShortcut(SHORTCUTS.newChat).map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </TooltipContent>
          </Tooltip>
          <Tooltip disabled={sidebarOpen}>
            <TooltipTrigger
              render={
                <RailButton
                  icon="metrics"
                  aria-current={
                    pathname.startsWith('/metrics') ? 'page' : undefined
                  }
                  className={
                    pathname.startsWith('/metrics')
                      ? 'bg-accent text-foreground'
                      : undefined
                  }
                  onClick={() => navigate({ to: '/metrics' })}
                >
                  معیارها
                </RailButton>
              }
            />
            <TooltipContent side="inline-end">معیارها</TooltipContent>
          </Tooltip>
        </div>
        <div className="relative m-2 h-9">
          <SidebarInput
            ref={input}
            data-testid="session-search"
            aria-label="جستجوی گفتگوها"
            placeholder="جستجوی گفتگوها"
            value={query}
            inert={!sidebarOpen}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('')
            }}
            data-sidebar-fade
            className={cn(
              'h-9 border-0 bg-muted ps-11 pe-8 text-sm shadow-none',
              FADE,
            )}
          />
          {sidebarOpen ? (
            <span className="pointer-events-none absolute start-0 top-0 grid size-9 place-items-center text-muted-foreground">
              <Icon name="search" />
            </span>
          ) : (
            <IconButton
              tooltipSide="inline-end"
              className="absolute start-0 top-0 size-9"
              icon="search"
              iconSize={18}
              label="جستجو"
              onClick={() => {
                focusSearch.current = true
                setSidebarOpen(true)
              }}
            />
          )}
          {sidebarOpen && query && (
            <IconButton
              icon="x"
              label="پاک کردن جستجو"
              size="sm"
              className="absolute end-1 top-1 size-7"
              onClick={() => {
                setQuery('')
                input.current?.focus()
              }}
            />
          )}
        </div>
        <SidebarContent className="gap-0">
          {sidebarListMounted && (
            <nav
              aria-label="لیست گفتگوها"
              data-sidebar-fade
              inert={!sidebarOpen}
              className={cn(
                'min-h-0 flex-1 overflow-auto px-2',
                sidebarOpen
                  ? 'opacity-100 transition-opacity duration-(--sidebar-fade-in-duration) delay-(--sidebar-fade-in-duration) starting:opacity-0'
                  : 'opacity-0 transition-opacity duration-(--sidebar-fade-out-duration)',
              )}
            >
              {status === 'loading' ? (
                <div>
                  <output className="sr-only">در حال دریافت گفتگوها…</output>
                  {[85, 70, 80, 60, 75, 65].map((width, index) => (
                    <div key={index} className="flex h-8 items-center px-2">
                      <Skeleton
                        className="h-3"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  ))}
                </div>
              ) : status === 'error' ? (
                // The 260 px sidebar cannot hold the text and the button on one row.
                <div className="flex flex-col items-start ps-8">
                  <EmptyState
                    size="sm"
                    tone="error"
                    title="لیست گفتگوها دریافت نشد."
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ps-3 pe-2"
                    onClick={refresh}
                  >
                    تلاش دوباره
                  </Button>
                </div>
              ) : groups.length === 0 ? (
                <EmptyState
                  size="sm"
                  title={
                    query.trim()
                      ? 'گفتگویی با این عنوان پیدا نشد.'
                      : 'هنوز گفتگویی ندارید.'
                  }
                />
              ) : (
                groups.map((group) => (
                  <section
                    key={group.key}
                    aria-label={group.label}
                    className="mb-4"
                  >
                    <h2 className="flex h-7 items-center ps-11 pe-2 text-xs font-medium text-muted-foreground">
                      {group.label}
                    </h2>
                    <SidebarMenu className="gap-0">
                      {group.items.map((s) => (
                        <SessionRow
                          key={s.id}
                          s={s}
                          active={id === s.id}
                          onOpen={() => navigate({ to: '/c/' + s.id })}
                        />
                      ))}
                    </SidebarMenu>
                  </section>
                ))
              )}
            </nav>
          )}
        </SidebarContent>
        <SidebarFooter className="border-t border-border p-2">
          <SettingsMenu collapsed={!sidebarOpen} />
        </SidebarFooter>
      </Sidebar>
    </nav>
  )
}
