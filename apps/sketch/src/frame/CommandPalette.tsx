import type { PaletteCommand } from '@/lib/commands'

import { Command as CommandPrimitive } from 'cmdk'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { useCommands, usePalette } from '@/lib/commands'
import { displayTitle, formatRunTime } from '@/lib/labels'
import { matchesQuery } from '@/lib/search'
import { sessionActivity } from '@/lib/session-time'
import { formatShortcut } from '@/lib/shortcuts'
import { useSessionList } from '@/lib/use-session-list'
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
import { Kbd, KbdGroup } from '@bonyad/ui/kbd'
import { Skeleton } from '@bonyad/ui/skeleton'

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
              <KbdGroup dir="ltr" className="ms-auto">
                {formatShortcut(command.shortcut).map((key) => (
                  <Kbd
                    key={key}
                    className="border border-border bg-transparent"
                  >
                    {key}
                  </Kbd>
                ))}
              </KbdGroup>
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
          <DialogTitle>پالت دستورها</DialogTitle>
          <DialogDescription>دستور یا گفتگویی را جستجو کنید.</DialogDescription>
        </DialogHeader>
        <Command
          dir="rtl"
          loop
          vimBindings={false}
          filter={(value, search, keywords) =>
            matchesQuery([value, ...(keywords ?? [])].join(' '), search) ? 1 : 0
          }
        >
          <CommandInput
            value={query}
            onValueChange={setQuery}
            aria-label="جستجو و فرمان‌ها"
            placeholder="یک فرمان یا عنوان گفتگو را بنویسید…"
          />
          <CommandList>
            <CommandEmpty className="flex h-16 items-center justify-center py-0">
              نتیجه‌ای پیدا نشد.
            </CommandEmpty>
            {group('actions', 'کارها')}
            <CommandGroup
              heading={searching ? 'گفتگوها' : 'گفتگوهای اخیر'}
              forceMount={status !== 'ready'}
            >
              {status === 'loading' && (
                <CommandPrimitive.Loading aria-label="در حال دریافت گفتگوها…">
                  <span className="sr-only">در حال دریافت گفتگوها…</span>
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
                  value="گفتگوها دریافت نشدند. تلاش دوباره"
                  className={itemClass}
                  onSelect={refresh}
                >
                  <Icon name="circle-alert" className="text-destructive!" />
                  گفتگوها دریافت نشدند. تلاش دوباره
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
                    dir="rtl"
                    className="min-w-0 flex-1 truncate [text-align:right]"
                  >
                    {displayTitle(s)}
                  </span>
                  <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                    {s.running
                      ? 'در حال کار'
                      : formatRunTime(sessionActivity(s), { compact: true })}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
            {group('view', 'نما')}
            {group('theme', 'پوسته')}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
