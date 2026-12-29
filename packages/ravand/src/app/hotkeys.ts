'use client'

import { hotkey } from '@tanstack/react-hotkeys'

/**
 * The keyboard shortcuts Ravand registers, so every panel uses the same keys. Ravand's components
 * register them with `useHotkey` from `@tanstack/react-hotkeys`. `?` lists the shortcuts of the
 * current page.
 *
 * - `commandPalette` (`Mod+K`): `CommandPalette`.
 * - `showShortcuts` (`?`): the shortcuts dialog `RavandProvider` mounts.
 * - `toggleSidebar` (`Mod+B`): `MainLayout`.
 * - `submitForm` (`Mod+S`, or `Mod+Enter`): `Form`, while focus is inside it.
 * - `focusSearch` (`/`): `DataTableToolbar`'s search box.
 * - `nextRow` / `previousRow` (`J` / `K`), `toggleRow` (`X`), `openRow` (`Enter`),
 *   `clearSelection` (`Escape`): `DataTable`.
 * - `nextRecord` / `previousRecord` (`ArrowRight` / `ArrowLeft`): `RecordPager`.
 * - `create` (`C`): `CreateButton`, a list page's "new" button.
 *
 * @example
 * // Show a shared key beside its control
 * <HotkeyKbd hotkey={ravandHotkeys.commandPalette} aria-hidden />
 */
export const ravandHotkeys = {
  commandPalette: hotkey('Mod+K'),
  showShortcuts: hotkey('?'),
  toggleSidebar: hotkey('Mod+B'),
  submitForm: hotkey({ default: 'Mod+S', alternates: ['Mod+Enter'] }),
  focusSearch: hotkey('/'),
  nextRow: hotkey('J'),
  previousRow: hotkey('K'),
  toggleRow: hotkey('X'),
  openRow: hotkey('Enter'),
  clearSelection: hotkey('Escape'),
  nextRecord: hotkey('ArrowRight'),
  previousRecord: hotkey('ArrowLeft'),
  create: hotkey('C'),
} as const

const OVERLAYS =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

/**
 * `enabled` for a page shortcut: off while focus is inside a dialog, a menu or a listbox, whose
 * own keys (type-ahead, Enter) win. Ravand's dialogs also suspend page shortcuts with an
 * exclusive scope; this covers the app's own overlays.
 */
export const outsideOverlay = () => {
  if (typeof document === 'undefined') return true
  const active = document.activeElement
  // CommandPalette suspends page hotkeys with its own exclusive HotkeysProvider scope;
  // keeping outsideOverlay() true there lets its command list still see page shortcuts.
  if (active?.closest('[data-ravand-command-palette]')) return true
  return !active?.closest(OVERLAYS)
}
