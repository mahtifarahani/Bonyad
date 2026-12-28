import type { RefObject } from 'react'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Outlet, useLocation, useNavigate } from '@tanstack/react-router'

import {
  CommandsProvider,
  usePalette,
  useRegisterCommands,
} from '@/lib/commands'
import { DIR, tx } from '@/lib/i18n'
import { modalOpen, SHORTCUT_GROUP, SHORTCUTS } from '@/lib/shortcuts'
import { ENTER } from '@/lib/motion'
import { transitionTheme, useTheme } from '@bonyad/ravand/app'
import { SidebarInset, SidebarProvider } from '@bonyad/ui/sidebar'
import { useHotkey } from '@tanstack/react-hotkeys'

import { AppSidebar } from './AppSidebar'
import { CommandPalette } from './CommandPalette'
import { FrameProvider, NEW_CHAT_EVENT, useFrame } from './frame'
import { MainHeader } from './MainHeader'
import { PageHeaderSlot } from './page-header'

function useGlobalShortcuts(newChat: () => void) {
  const { sidebarOpen, setSidebarOpen } = useFrame()
  const { toggle } = usePalette()
  useHotkey(
    SHORTCUTS.palette,
    () => {
      if (!modalOpen('[data-testid="command-palette"]')) toggle()
    },
    {
      requireReset: true,
      meta: {
        name: tx('جستجو و فرمان‌ها', 'Search and commands'),
        group: SHORTCUT_GROUP,
      },
    },
  )
  useHotkey(SHORTCUTS.newChat, newChat, {
    requireReset: true,
    meta: { name: tx('گفتگوی تازه', 'New chat'), group: SHORTCUT_GROUP },
  })
  useHotkey(SHORTCUTS.sidebar, () => setSidebarOpen(!sidebarOpen), {
    requireReset: true,
    meta: { name: tx('نوار کناری', 'Sidebar'), group: SHORTCUT_GROUP },
  })
}

function screenKey(pathname: string) {
  const [, a, b] = pathname.split('/')
  if (!a) return 'start'
  if (a === 'c' && b) return 'chat:' + b
  if (a === 'metrics') return b ? 'metrics:' + b : 'metrics'
  return pathname
}

function useScreenEnter(ref: RefObject<HTMLDivElement | null>, key: string) {
  const last = useRef(key)
  useLayoutEffect(() => {
    if (last.current === key) return
    last.current = key
    const el = ref.current
    if (!el || document.documentElement.dataset.modality === 'keyboard') return
    for (const a of el.getAnimations()) a.cancel()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    // No fill: a lingering transform would become the containing block of fixed children.
    el.animate(
      reduce
        ? [{ opacity: 0.5 }, { opacity: 1 }]
        : [
            { opacity: 0.5, transform: `translateY(${ENTER.lift}px)` },
            { opacity: 1, transform: 'none' },
          ],
      { duration: ENTER.duration, easing: ENTER.easing },
    )
  }, [key, ref])
}

function FrameContents() {
  const { sidebarOpen, setSidebarOpen } = useFrame()
  const pathname = useLocation({ select: (location) => location.pathname })
  const navigate = useNavigate()
  const screen = useRef<HTMLDivElement>(null)
  useScreenEnter(screen, screenKey(pathname))
  const { resolvedTheme, setTheme } = useTheme()
  const newChat = useCallback(() => {
    if (pathname === '/') window.dispatchEvent(new Event(NEW_CHAT_EVENT))
    else navigate({ to: '/' })
  }, [pathname, navigate])
  useGlobalShortcuts(newChat)
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--frame-shift',
      sidebarOpen
        ? 'calc(var(--sidebar-width) / 2)'
        : 'calc((var(--sidebar-width-icon) + 16px) / 2)',
    )
    return () => {
      document.documentElement.style.removeProperty('--frame-shift')
    }
  }, [sidebarOpen])
  useRegisterCommands([
    {
      id: 'new-chat',
      group: 'actions',
      label: tx('گفتگوی تازه', 'New chat'),
      icon: 'new-chat',
      shortcut: SHORTCUTS.newChat,
      keywords: tx('جدید شروع', 'new start').split(' '),
      run: newChat,
    },
    ...(pathname !== '/metrics'
      ? [
          {
            id: 'metrics',
            group: 'actions' as const,
            label: tx('رفتن به معیارها', 'Go to metrics'),
            icon: 'metrics' as const,
            keywords: tx('آمار گزارش', 'stats report').split(' '),
            run: () => navigate({ to: '/metrics' }),
          },
        ]
      : []),
    {
      id: 'sidebar',
      group: 'view',
      label: sidebarOpen
        ? tx('جمع کردن نوار کناری', 'Collapse sidebar')
        : tx('باز کردن نوار کناری', 'Expand sidebar'),
      icon: 'panel-start',
      shortcut: SHORTCUTS.sidebar,
      run: () => setSidebarOpen(!sidebarOpen),
    },
    {
      id: 'theme-light',
      group: 'theme',
      label: tx('پوستهٔ روشن', 'Light theme'),
      icon: 'sun',
      keywords: tx('تم روز', 'theme day').split(' '),
      checked: resolvedTheme === 'light',
      run: () => transitionTheme(() => setTheme('light')),
    },
    {
      id: 'theme-dark',
      group: 'theme',
      label: tx('پوستهٔ تیره', 'Dark theme'),
      icon: 'moon',
      keywords: tx('تم شب', 'theme night').split(' '),
      checked: resolvedTheme === 'dark',
      run: () => transitionTheme(() => setTheme('dark')),
    },
  ])
  const [headerSlot, setHeaderSlot] = useState<HTMLDivElement | null>(null)
  // The shell of a Ravand panel (MainLayout): shadcn's sidebar, and an inset with one header and
  // the screen.
  return (
    <SidebarProvider
      dir={DIR}
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      className="h-svh min-h-0 overflow-hidden text-foreground"
    >
      <a href="#main" className="skip-link">
        {tx('پرش به محتوای اصلی', 'Skip to main content')}
      </a>
      <AppSidebar newChat={newChat} />
      <CommandPalette />
      <SidebarInset
        id="main"
        tabIndex={-1}
        className="h-svh min-h-0 min-w-0 overflow-hidden outline-none"
      >
        <MainHeader slotRef={setHeaderSlot} />
        <div ref={screen} data-slot="screen" className="min-h-0 min-w-0 flex-1">
          <PageHeaderSlot value={headerSlot}>
            <Outlet />
          </PageHeaderSlot>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export function AppFrame() {
  return (
    <FrameProvider>
      <CommandsProvider>
        <FrameContents />
      </CommandsProvider>
    </FrameProvider>
  )
}
