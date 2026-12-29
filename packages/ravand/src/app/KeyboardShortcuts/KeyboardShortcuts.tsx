'use client'

import { useId, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from '@bonyad/ui/field'
import { Switch } from '@bonyad/ui/switch'
import {
  HotkeysProvider,
  useHotkey,
  useSuspendCharacterKeys,
} from '@tanstack/react-hotkeys'

import { HotkeyKbd } from '../HotkeyKbd/HotkeyKbd'
import { outsideOverlay, ravandHotkeys } from '../hotkeys'
import { useRavandStrings } from '../useRavandStrings/useRavandStrings'
import { type Shortcut, useShortcuts } from '../useShortcuts/useShortcuts'

/**
 * The shortcuts dialog `RavandProvider` mounts: `?` opens it (so does the command palette's
 * «میانبرهای صفحه‌کلید»). It lists the named shortcuts of the current page by group, and has the
 * switch that turns single-key shortcuts off (WCAG 2.1.4).
 */
export function KeyboardShortcuts() {
  const t = useRavandStrings()
  const [open, setOpen] = useState(false)
  useHotkey(ravandHotkeys.showShortcuts, () => setOpen(true), {
    enabled: outsideOverlay,
    meta: { name: t.keyboardShortcuts, group: t.shortcutsGeneral },
  })
  // Persian and Arabic keyboards type `؟`, which the library does not read as `?`. Unnamed, so the
  // list shows the shortcut once. The cast is only for its types, which know US punctuation.
  useHotkey('؟' as '?', () => setOpen(true), { enabled: outsideOverlay })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {open && (
        <DialogContent className="max-h-[85svh] grid-rows-[auto_1fr_auto] sm:max-w-lg">
          {/* Owns the keyboard while open: the page's shortcuts don't fire behind it. */}
          <HotkeysProvider scope="ravand-shortcuts" exclusive>
            <ShortcutsBody />
          </HotkeysProvider>
        </DialogContent>
      )}
    </Dialog>
  )
}

function ShortcutsBody() {
  const t = useRavandStrings()
  const switchId = useId()
  const [suspended, setSuspended] = useSuspendCharacterKeys()
  const groups = groupShortcuts(useShortcuts(), [
    t.shortcutsGeneral,
    t.shortcutsNavigation,
    t.shortcutsList,
    t.shortcutsForm,
  ])

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.keyboardShortcuts}</DialogTitle>
        <DialogDescription className="sr-only">
          {t.keyboardShortcuts}
        </DialogDescription>
      </DialogHeader>
      {/* Focusable, so the keyboard can scroll a long list. */}
      <section
        aria-label={t.keyboardShortcuts}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="-mx-1 flex min-h-0 flex-col gap-5 overflow-y-auto rounded-md px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
      >
        {groups.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.noShortcuts}</p>
        )}
        {groups.map(([group, shortcuts]) => (
          <section key={group} className="flex flex-col gap-2">
            {group && (
              <h3 className="text-xs font-medium text-muted-foreground">
                {group}
              </h3>
            )}
            <dl className="flex flex-col gap-1.5">
              {shortcuts.map((shortcut) => (
                <div
                  key={shortcut.id}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <dt>{shortcut.name}</dt>
                  <dd>
                    <HotkeyKbd hotkey={shortcut.hotkey} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>
      <Field orientation="horizontal" className="border-t pt-4">
        <FieldContent>
          <FieldLabel htmlFor={switchId}>{t.singleKeyShortcuts}</FieldLabel>
          <FieldDescription>{t.singleKeyShortcutsDescription}</FieldDescription>
        </FieldContent>
        <Switch
          id={switchId}
          checked={!suspended}
          onCheckedChange={(checked) => setSuspended(!checked)}
        />
      </Field>
    </>
  )
}

/** Shortcuts by `meta.group`: the known groups first, in order, then the others as they come. */
function groupShortcuts(shortcuts: Shortcut[], order: string[]) {
  const groups = new Map<string, Shortcut[]>(order.map((g) => [g, []]))
  for (const shortcut of shortcuts) {
    const group = shortcut.group ?? ''
    groups.set(group, [...(groups.get(group) ?? []), shortcut])
  }
  return [...groups].filter(([, list]) => list.length > 0)
}
