'use client'

import {
  type Hotkey,
  type HotkeyRegistrationStatus,
  useHotkeyRegistrations,
} from '@tanstack/react-hotkeys'

/** One named shortcut on the current page (see `useShortcuts`). */
export interface Shortcut {
  /** The registration's id. */
  id: string
  /** `meta.name`. */
  name: string
  /** `meta.group`, or `undefined`. */
  group?: string
  /** The chord or sequence for this platform. */
  hotkey: Hotkey
  /** `'active'`, `'suspended'` (another scope owns the keyboard) or `'disabled'`. */
  status: HotkeyRegistrationStatus
  /** Runs the shortcut's action, as a command palette does. Returns `false` while disabled. */
  trigger: () => boolean
}

/**
 * The named shortcuts mounted right now: every `useHotkey` with a `meta.name` (Ravand's own and
 * the app's), once per name and key (alternates and repeated registrations, such as one per form,
 * are merged), in registration order. The shortcuts dialog (`?`) and `CommandPalette` are built
 * from it.
 *
 * @example
 * const shortcuts = useShortcuts()
 * shortcuts.map((s) => <li key={s.id}>{s.name} <HotkeyKbd hotkey={s.hotkey} /></li>)
 */
export function useShortcuts(): Shortcut[] {
  const registrations = useHotkeyRegistrations()
  const seen = new Set<string>()
  const shortcuts: Shortcut[] = []
  for (const reg of registrations) {
    const name = reg.options.meta?.name
    if (!name || reg.alternateOf) continue
    const key = `${name}\u0000${JSON.stringify(reg.hotkey)}`
    if (seen.has(key)) continue
    seen.add(key)
    shortcuts.push({
      id: reg.id,
      name,
      group: reg.options.meta?.group,
      hotkey: reg.hotkey,
      status: reg.status,
      trigger: () => reg.trigger(),
    })
  }
  return shortcuts
}
