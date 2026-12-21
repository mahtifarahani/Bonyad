import type { Ref } from 'react'

import { useLocation } from '@tanstack/react-router'

import { usePalette } from '@/lib/commands'
import { IS_FA, setLocale, tx } from '@/lib/i18n'
import { SHORTCUTS } from '@/lib/shortcuts'
import { cn } from 'tailwind-variants'
import { HotkeyKbd, ThemeToggle } from '@bonyad/ravand/app'
import { Button } from '@bonyad/ui/button'
import { Separator } from '@bonyad/ui/separator'
import { useSidebar } from '@bonyad/ui/sidebar'
import { IconButton } from '@/components/IconButton/IconButton'
import { Icon } from '@/components/Icon/Icon'
import { SketchLogo } from '@/components/SketchLogo/SketchLogo'

/**
 * The shell's one header, laid out like Ravand's MainLayout header: the sidebar toggle, the
 * screen's own header row (a portal slot, see page-header.tsx), then search, language and theme.
 */
export function MainHeader({ slotRef }: { slotRef: Ref<HTMLDivElement> }) {
  const { open, isMobile, toggleSidebar } = useSidebar()
  const palette = usePalette()
  const inChat = useLocation({
    select: (location) => location.pathname.startsWith('/c/'),
  })
  const expanded = open && !isMobile
  const languageLabel = IS_FA ? 'Switch to English' : 'تغییر زبان به فارسی'
  return (
    <header
      data-slot="main-header"
      className="flex h-14 min-w-0 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-sm md:px-4"
    >
      <div className="flex shrink-0 items-center gap-2">
        <IconButton
          className="size-9"
          icon="panel-start"
          iconSize={18}
          shortcut={SHORTCUTS.sidebar}
          label={
            expanded
              ? tx('جمع کردن لیست', 'Collapse sidebar')
              : tx('باز کردن لیست', 'Expand sidebar')
          }
          onClick={toggleSidebar}
        />
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary md:hidden">
          <SketchLogo className="size-4" />
        </span>
      </div>
      <Separator
        orientation="vertical"
        className="hidden h-4 data-vertical:self-center md:block"
      />
      <div
        ref={slotRef}
        data-slot="main-header-page"
        className="flex min-w-0 flex-1 items-center gap-3"
      />
      <div
        data-slot="main-header-toolbar"
        className="flex shrink-0 items-center gap-1 sm:gap-1.5"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => palette.open()}
          className={cn(
            'h-9 gap-2 px-3 text-muted-foreground hover:text-foreground max-sm:size-9 max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 max-sm:shadow-none',
            inChat ? 'lg:min-w-44' : 'sm:min-w-52 md:min-w-64',
          )}
        >
          <Icon name="search" />
          <span
            className={cn(
              'sr-only truncate text-xs',
              inChat ? 'lg:not-sr-only' : 'sm:not-sr-only',
            )}
          >
            {tx('جستجو و فرمان‌ها…', 'Search and commands…')}
          </span>
          <HotkeyKbd
            hotkey={SHORTCUTS.palette}
            aria-hidden
            className={cn(
              'ms-auto hidden',
              inChat ? 'lg:inline-flex' : 'sm:inline-flex',
            )}
          />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="size-9 gap-1.5 px-0 xl:w-auto xl:px-2.5"
          onClick={() => setLocale(IS_FA ? 'en' : 'fa')}
          title={languageLabel}
        >
          <Icon name="language" />
          <span
            lang={IS_FA ? 'en' : 'fa'}
            className="sr-only text-xs font-medium xl:not-sr-only"
          >
            {IS_FA ? 'English' : 'فارسی'}
          </span>
        </Button>
        <ThemeToggle size="icon-sm" className="size-9" />
      </div>
    </header>
  )
}
