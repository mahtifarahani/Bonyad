import { useRef, useState } from 'react'
import { Link, useLocation, useParams } from '@tanstack/react-router'

import { groupSessions } from '@/lib/group-sessions'
import { tx } from '@/lib/i18n'
import { displayTitle } from '@/lib/labels'
import { matchesQuery } from '@/lib/search'
import { SHORTCUTS } from '@/lib/shortcuts'
import { useNow } from '@/lib/use-now'
import { useSessionList } from '@/lib/use-session-list'
import { Button } from '@bonyad/ui/button'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { SketchLogo } from '@/components/SketchLogo/SketchLogo'
import { HotkeyKbd } from '@bonyad/ravand/app'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@bonyad/ui/sidebar'
import { Skeleton } from '@bonyad/ui/skeleton'

import { useFrame } from './frame'
import { SessionRow } from './SessionRow'
import { SettingsMenu } from './SettingsMenu'

// Menu rows as in Ravand's MainLayout.
const MENU_BUTTON = 'h-10 gap-2.5 rounded-lg px-3 text-sm [&_svg]:size-[18px]'

export function AppSidebar({ newChat }: { newChat(): void }) {
  const { sidebarOpen } = useFrame()
  const { visible, status, refresh } = useSessionList()
  const id = useParams({ strict: false }).id
  const pathname = useLocation({ select: (location) => location.pathname })
  const [query, setQuery] = useState('')
  const now = useNow()
  const input = useRef<HTMLInputElement>(null)
  const groups = groupSessions(
    visible.filter((s) => matchesQuery(displayTitle(s), query)),
    now,
  )
  return (
    <nav aria-label={tx('نوار کناری', 'Sidebar')}>
      <Sidebar
        collapsible="icon"
        data-testid="sidebar"
        data-state={sidebarOpen ? 'expanded' : 'collapsed'}
      >
        <SidebarHeader className="h-14 justify-center border-b border-sidebar-border py-0">
          <div className="flex items-center gap-2.5 overflow-hidden px-1">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <SketchLogo className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm leading-tight font-semibold text-sidebar-foreground">
                {tx('اسکچ', 'Sketch')}
              </span>
              <span className="block truncate text-xs leading-tight text-muted-foreground">
                {tx('نمونه‌سازی روی بنیاد', 'Prototyping on Bonyad')}
              </span>
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent className="gap-0">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    className={MENU_BUTTON}
                    tooltip={{
                      children: (
                        <>
                          {tx('گفتگوی تازه', 'New chat')}
                          <HotkeyKbd hotkey={SHORTCUTS.newChat} />
                        </>
                      ),
                    }}
                    onClick={newChat}
                  >
                    <Icon name="new-chat" />
                    <span>{tx('گفتگوی تازه', 'New chat')}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    className={MENU_BUTTON}
                    isActive={pathname.startsWith('/metrics')}
                    tooltip={tx('معیارها', 'Metrics')}
                    render={<Link to="/metrics" />}
                  >
                    <Icon name="metrics" />
                    <span>{tx('معیارها', 'Metrics')}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup className="min-h-0 flex-1 pt-0 group-data-[collapsible=icon]:hidden">
            <div className="relative mb-2">
              <span className="pointer-events-none absolute start-0 top-0 grid size-9 place-items-center text-muted-foreground">
                <Icon name="search" />
              </span>
              <SidebarInput
                ref={input}
                data-testid="session-search"
                aria-label={tx('جستجوی گفتگوها', 'Search chats')}
                placeholder={tx('جستجوی گفتگوها', 'Search chats')}
                value={query}
                inert={!sidebarOpen}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setQuery('')
                }}
                className="h-9 rounded-lg ps-9 pe-8 text-sm"
              />
              {query && (
                <IconButton
                  icon="x"
                  label={tx('پاک کردن جستجو', 'Clear search')}
                  size="sm"
                  className="absolute end-1 top-1 size-7"
                  onClick={() => {
                    setQuery('')
                    input.current?.focus()
                  }}
                />
              )}
            </div>
            <nav
              aria-label={tx('لیست گفتگوها', 'Chats')}
              inert={!sidebarOpen}
              className="min-h-0 flex-1 overflow-auto"
            >
              {status === 'loading' ? (
                <div>
                  <output className="sr-only">
                    {tx('در حال دریافت گفتگوها…', 'Loading chats…')}
                  </output>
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
                <div className="flex flex-col items-start">
                  <EmptyState
                    size="sm"
                    tone="error"
                    title={tx(
                      'لیست گفتگوها دریافت نشد.',
                      'Could not load the chats.',
                    )}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ps-3 pe-2"
                    onClick={refresh}
                  >
                    {tx('تلاش دوباره', 'Try again')}
                  </Button>
                </div>
              ) : groups.length === 0 ? (
                <EmptyState
                  size="sm"
                  title={
                    query.trim()
                      ? tx(
                          'گفتگویی با این عنوان پیدا نشد.',
                          'No chat matches this title.',
                        )
                      : tx('هنوز گفتگویی ندارید.', 'No chats yet.')
                  }
                />
              ) : (
                groups.map((group) => (
                  <section
                    key={group.key}
                    aria-label={group.label}
                    className="mb-3"
                  >
                    <SidebarGroupLabel render={<h2>{group.label}</h2>}>
                      {group.label}
                    </SidebarGroupLabel>
                    <SidebarMenu className="gap-0.5">
                      {group.items.map((s) => (
                        <SessionRow key={s.id} s={s} active={id === s.id} />
                      ))}
                    </SidebarMenu>
                  </section>
                ))
              )}
            </nav>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <SettingsMenu />
        </SidebarFooter>
      </Sidebar>
    </nav>
  )
}
