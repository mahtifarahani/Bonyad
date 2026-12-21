import type { RefObject } from 'react'

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from '@tanstack/react-router'

import {
  CommandsProvider,
  usePalette,
  useRegisterCommands,
} from '@/lib/commands'
import { matches, SHORTCUTS } from '@/lib/shortcuts'
import { useTheme } from '@/lib/theme'
import { ENTER } from '@/lib/motion'
import { SidebarProvider } from '@bonyad/ui/sidebar'

import { AppSidebar } from './AppSidebar'
import { CommandPalette } from './CommandPalette'
import { FrameProvider, NEW_CHAT_EVENT, useFrame } from './frame'

function useGlobalShortcuts(newChat: () => void) {
  const { sidebarOpen, setSidebarOpen } = useFrame()
  const { toggle } = usePalette()
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (matches(event, SHORTCUTS.palette)) {
        const otherDialog = [
          ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
        ].some(
          (dialog) =>
            !dialog.matches('[data-testid="command-palette"]') &&
            dialog.getAttribute('aria-modal') !== 'false' &&
            dialog.getClientRects().length > 0,
        )
        if (otherDialog) return
        event.preventDefault()
        toggle()
      } else if (matches(event, SHORTCUTS.newChat)) {
        event.preventDefault()
        newChat()
      } else if (matches(event, SHORTCUTS.sidebar)) {
        event.preventDefault()
        setSidebarOpen(!sidebarOpen)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sidebarOpen, setSidebarOpen, toggle, newChat])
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
  const { theme, setTheme } = useTheme()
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
      label: 'گفتگوی تازه',
      icon: 'new-chat',
      shortcut: SHORTCUTS.newChat,
      keywords: ['جدید', 'شروع'],
      run: newChat,
    },
    ...(pathname !== '/metrics'
      ? [
          {
            id: 'metrics',
            group: 'actions' as const,
            label: 'رفتن به معیارها',
            icon: 'metrics' as const,
            keywords: ['آمار', 'گزارش'],
            run: () => navigate({ to: '/metrics' }),
          },
        ]
      : []),
    {
      id: 'sidebar',
      group: 'view',
      label: sidebarOpen ? 'جمع کردن نوار کناری' : 'باز کردن نوار کناری',
      icon: 'panel-start',
      shortcut: SHORTCUTS.sidebar,
      run: () => setSidebarOpen(!sidebarOpen),
    },
    {
      id: 'theme-light',
      group: 'theme',
      label: 'پوستهٔ روشن',
      icon: 'sun',
      keywords: ['تم', 'حالت روز'],
      checked: theme === 'light',
      run: () => setTheme('light', { instant: true }),
    },
    {
      id: 'theme-dark',
      group: 'theme',
      label: 'پوستهٔ تیره',
      icon: 'moon',
      keywords: ['تم', 'حالت شب'],
      checked: theme === 'dark',
      run: () => setTheme('dark', { instant: true }),
    },
  ])
  return (
    <SidebarProvider
      dir="rtl"
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      className="h-svh min-h-0 overflow-hidden bg-sidebar text-foreground"
    >
      <a href="#main" className="skip-link">
        پرش به محتوای اصلی
      </a>
      <AppSidebar newChat={newChat} />
      <CommandPalette />
      <main
        id="main"
        dir="rtl"
        tabIndex={-1}
        className="m-2 h-[calc(100svh-16px)] min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-background"
      >
        <div ref={screen} data-slot="screen" className="h-full min-w-0">
          <Outlet />
        </div>
      </main>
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
