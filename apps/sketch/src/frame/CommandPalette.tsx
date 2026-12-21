import type { PaletteCommand } from '@/lib/commands'

import { Command as CommandPrimitive } from 'cmdk'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { useCommands, usePalette } from '@/lib/commands'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { matchesQuery } from '@/lib/search'
import { sessionActivity } from '@/lib/session-time'
import { useSessionList } from '@/lib/use-session-list'
import { HotkeyKbd } from '@bonyad/ravand/app'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@bonyad/ui/command'
import { Icon } from '@/components/Icon/Icon'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'
import { Skeleton } from '@bonyad/ui/skeleton'
import { DIR, tx } from '@/lib/i18n'

const itemClass = 'h-8 gap-2.5 px-2.5 transition-none! active:transform-none!'

export function CommandPalette() {
  const palette = usePalette()
  const commands = useCommands()
  const { visible, status, refresh } = useSessionList()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  // A closed palette opens with an empty query.
  if (!palette.isOpen && query) setQuery('')
  const searching = query.trim().length > 0
  // shortcut: caps at 50, add paging if chat counts grow
  const chats = searching
    ? visible.filter((s) => matchesQuery(displayTitle(s), query)).slice(0, 50)
    : [...visible].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
  const run = (action: () => void) => {
    palette.close()
    action()
  }
  const group = (name: PaletteCommand['group'], heading: string) => (
    <CommandGroup heading={heading}>
      {commands
        .filter((c) => c.group === name)
        .map((command) => (
          <CommandItem
            key={command.id}
            value={`${command.label} ${command.id}`}
            keywords={command.keywords}
            data-checked={command.checked}
            className={itemClass}
            onSelect={() => run(command.run)}
          >
            <Icon name={command.icon} />
            <span className="min-w-0 flex-1 truncate">{command.label}</span>
            {command.shortcut && (
              <HotkeyKbd
                hotkey={command.shortcut}
                aria-hidden
                className="ms-auto [&_kbd]:border [&_kbd]:border-border [&_kbd]:bg-transparent"
              />
            )}
          </CommandItem>
        ))}
    </CommandGroup>
  )
  return (
    // CommandDialog's parts, so the test id and focus checks reach the popup itself.
    <Dialog
      open={palette.isOpen}
      onOpenChange={(open) => {
        setQuery('')
        if (open) palette.open()
        else palette.close()
      }}
    >
      <DialogContent
        data-testid="command-palette"
        showCloseButton={false}
        className="top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{tx('پالت دستورها', 'Command palette')}</DialogTitle>
          <DialogDescription>
            {tx(
              'دستور یا گفتگویی را جستجو کنید.',
              'Search for a command or a chat.',
            )}
          </DialogDescription>
        </DialogHeader>
        <Command
          dir={DIR}
          loop
          vimBindings={false}
          filter={(value, search, keywords) =>
            matchesQuery([value, ...(keywords ?? [])].join(' '), search) ? 1 : 0
          }
        >
          <CommandInput
            value={query}
            onValueChange={setQuery}
            aria-label={tx('جستجو و فرمان‌ها', 'Search and commands')}
            placeholder={tx(
              'یک فرمان یا عنوان گفتگو را بنویسید…',
              'Type a command or a chat title…',
            )}
          />
          <CommandList>
            <CommandEmpty className="flex h-16 items-center justify-center py-0">
              {tx('نتیجه‌ای پیدا نشد.', 'No results.')}
            </CommandEmpty>
            {group('actions', tx('کارها', 'Steps'))}
            <CommandGroup
              heading={
                searching
                  ? tx('گفتگوها', 'Chats')
                  : tx('گفتگوهای اخیر', 'Recent chats')
              }
              forceMount={status !== 'ready'}
            >
              {status === 'loading' && (
                <CommandPrimitive.Loading
                  aria-label={tx('در حال دریافت گفتگوها…', 'Loading chats…')}
                >
                  <span className="sr-only">
                    {tx('در حال دریافت گفتگوها…', 'Loading chats…')}
                  </span>
                  {['w-3/5', 'w-2/5'].map((width) => (
                    <div key={width} className="flex h-8 items-center px-2.5">
                      <Skeleton className={`h-3 animate-none ${width}`} />
                    </div>
                  ))}
                </CommandPrimitive.Loading>
              )}
              {status === 'error' && (
                <CommandItem
                  forceMount
                  value={tx(
                    'گفتگوها دریافت نشدند. تلاش دوباره',
                    'Could not load the chats. Try again',
                  )}
                  className={itemClass}
                  onSelect={refresh}
                >
                  <Icon name="circle-alert" className="text-destructive!" />
                  {tx(
                    'گفتگوها دریافت نشدند. تلاش دوباره',
                    'Could not load the chats. Try again',
                  )}
                </CommandItem>
              )}
              {chats.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`${displayTitle(s)} ${s.id}`}
                  className={itemClass}
                  onSelect={() => run(() => navigate({ to: '/c/' + s.id }))}
                >
                  <Icon name="chat" />
                  <span
                    dir="auto"
                    className="min-w-0 flex-1 truncate text-start"
                  >
                    {displayTitle(s)}
                  </span>
                  <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                    {s.running
                      ? tx('در حال کار', 'Working')
                      : formatRunTime(sessionActivity(s), { compact: true })}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
            {group('view', tx('نما', 'View'))}
            {group('theme', tx('پوسته', 'Theme'))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
