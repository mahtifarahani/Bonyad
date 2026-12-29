'use client'

import { type ReactNode, useRef, useState } from 'react'

import { Button } from '@bonyad/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@bonyad/ui/command'
import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { useLocale } from '@bonyad/ui/locale'
import {
  IconBolt,
  IconKeyboard,
  IconMoon,
  IconSearch,
  IconSun,
} from '@tabler/icons-react'
import {
  HotkeysProvider,
  useFormatForAria,
  useHotkey,
} from '@tanstack/react-hotkeys'
import { useNavigate } from '@tanstack/react-router'

import {
  HotkeyKbd,
  ravandHotkeys,
  transitionTheme,
  useRavandStrings,
  useShortcuts,
  useTheme,
} from '../../app'
import { useMenu } from '../../router'
import { groupMenu } from '../MainLayout/groupMenu'

export interface CommandPaletteProps {
  /**
   * The app's own commands, as shadcn `CommandGroup`s of `CommandItem`s. Run each item's action
   * through `run`: it closes the palette first, then runs it.
   */
  children?: (run: (action: () => void) => void) => ReactNode
}

/**
 * The panel's command palette (shadcn `CommandDialog`), opened with `Mod+K` or its search button.
 * It needs no list of its own:
 * - «صفحه‌ها» ("Pages"), or each `staticData.menu.group` heading: the menu (`useMenu`), with each
 *   route's `staticData.hotkey`;
 * - «فرمان‌ها» ("Commands"): every named shortcut on the current page (`useShortcuts`: the
 *   app's `useHotkey(…, { meta: { name } })`, «ذخیره», «جستجو در فهرست», …), the theme switch,
 *   then the app's own `children`.
 *
 * While open, the page's shortcuts pause. Put it in `MainLayout`'s `toolbar`.
 *
 * @example
 * <MainLayout
 *   toolbar={
 *     <CommandPalette>
 *       {(run) => (
 *         <CommandGroup heading="سفارش">
 *           <CommandItem onSelect={() => run(() => showModal(CreateOrderDialog))}>
 *             ثبت سریع سفارش
 *           </CommandItem>
 *         </CommandGroup>
 *       )}
 *     </CommandPalette>
 *   }
 * />
 */
export function CommandPalette({ children }: CommandPaletteProps) {
  const t = useRavandStrings()
  const [open, setOpen] = useState(false)
  // Runs after the dialog has closed and given focus back, so an action can move focus.
  const pending = useRef<(() => void) | null>(null)
  const formatForAria = useFormatForAria()
  useHotkey(ravandHotkeys.commandPalette, () => setOpen(true), {
    requireReset: true,
    meta: { name: t.commandPalette, group: t.shortcutsGeneral },
  })

  const run = (action: () => void) => {
    pending.current = action
    setOpen(false)
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-9 gap-2 px-3 text-muted-foreground hover:text-foreground max-md:h-10 max-sm:size-10 max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 max-sm:shadow-none sm:max-w-80 sm:min-w-0 sm:shrink lg:min-w-64"
        aria-keyshortcuts={formatForAria(ravandHotkeys.commandPalette)}
        onClick={() => setOpen(true)}
      >
        <IconSearch className="size-4 shrink-0" aria-hidden />
        <span className="sr-only text-xs sm:not-sr-only sm:min-w-0 sm:truncate">
          {t.commandPalette}
        </span>
        <HotkeyKbd
          hotkey={ravandHotkeys.commandPalette}
          aria-hidden
          className="ms-auto hidden sm:inline-flex"
        />
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) return
          const action = pending.current
          pending.current = null
          action?.()
        }}
        title={t.commandPalette}
        description={t.commandPlaceholder}
      >
        {/* Owns the keyboard while open; Mod+K here closes it again. */}
        <HotkeysProvider scope="ravand-command-palette" exclusive>
          <PaletteBody close={() => setOpen(false)} run={run}>
            {children}
          </PaletteBody>
        </HotkeysProvider>
      </CommandDialog>
    </>
  )
}

/** Commands that need a focused row or are pages already: not offered as commands. */
const notCommands = (t: ReturnType<typeof useRavandStrings>) =>
  new Set([t.commandPalette, t.nextRow, t.previousRow, t.toggleRow, t.openRow])

function PaletteBody({
  close,
  run,
  children,
}: {
  close: () => void
  run: (action: () => void) => void
  children: CommandPaletteProps['children']
}) {
  const t = useRavandStrings()
  const { locale } = useLocale()
  const navigate = useNavigate()
  const menu = useMenu()
  const menuGroups = groupMenu(menu)
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const skip = notCommands(t)
  const commands = useShortcuts().filter(
    (shortcut) =>
      shortcut.status !== 'disabled' &&
      shortcut.group !== t.shortcutsNavigation &&
      !skip.has(shortcut.name),
  )
  useHotkey(ravandHotkeys.commandPalette, close, { requireReset: true })

  return (
    <Command
      data-ravand-command-palette=""
      filter={(item, query) => {
        const q = normalizeSearchText(query, locale)
        if (!q) return true
        return (
          normalizeSearchText(item.label, locale).includes(q) ||
          normalizeSearchText(String(item.value), locale).includes(q) ||
          Boolean(
            item.keywords?.some((kw) =>
              normalizeSearchText(kw, locale).includes(q),
            ),
          )
        )
      }}
    >
      <CommandInput placeholder={t.commandPlaceholder} />
      {/* Outside the list: a listbox holds only its options. */}
      <CommandEmpty>{t.noMatches}</CommandEmpty>
      <CommandList className="max-h-96 [--scroll-fade-reveal:1.5rem] [--scroll-fade-size:2.5rem] supports-[animation-timeline:scroll()]:scroll-fade-y">
        {menuGroups.map((section, index) => (
          <CommandGroup
            key={section.label ?? `pages-${index}`}
            heading={section.label ?? t.commandPages}
          >
            {section.items.map(({ to, title, icon: Icon, hotkey }) => (
              <CommandItem
                key={to}
                value={`${title} ${to}`}
                keywords={section.label ? [section.label] : undefined}
                onSelect={() => run(() => void navigate({ to }))}
              >
                {Icon ? (
                  <Icon aria-hidden />
                ) : (
                  <span className="size-4 shrink-0" aria-hidden />
                )}
                <span>{title}</span>
                {hotkey && (
                  <CommandShortcut>
                    <HotkeyKbd hotkey={hotkey} aria-hidden />
                  </CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        <CommandGroup heading={t.commandActions}>
          {commands.map((command) => {
            const CommandIcon =
              command.name === t.keyboardShortcuts
                ? IconKeyboard
                : command.name === t.focusSearch
                  ? IconSearch
                  : IconBolt
            return (
              <CommandItem
                key={command.id}
                value={`${command.name} ${command.id}`}
                onSelect={() => run(() => command.trigger())}
              >
                <CommandIcon aria-hidden />
                <span>{command.name}</span>
                <CommandShortcut>
                  <HotkeyKbd hotkey={command.hotkey} aria-hidden />
                </CommandShortcut>
              </CommandItem>
            )
          })}
          <CommandItem
            value={isDark ? t.switchToLight : t.switchToDark}
            onSelect={() =>
              run(() =>
                transitionTheme(() => setTheme(isDark ? 'light' : 'dark')),
              )
            }
          >
            {isDark ? <IconSun aria-hidden /> : <IconMoon aria-hidden />}
            <span>{isDark ? t.switchToLight : t.switchToDark}</span>
          </CommandItem>
        </CommandGroup>
        {children?.(run)}
      </CommandList>
    </Command>
  )
}
