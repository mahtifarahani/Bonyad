import type { HotkeyKbdProps } from '@bonyad/ravand/app'

import { ravandHotkeys } from '@bonyad/ravand/app'
import { hotkey } from '@tanstack/react-hotkeys'
import { tx } from '@/lib/i18n'

export type ShellHotkey = HotkeyKbdProps['hotkey']

// The shell's keys, registered with TanStack's useHotkey as in every Ravand panel, so the `?`
// dialog lists them. The palette and the sidebar reuse Ravand's own keys.
export const SHORTCUTS = {
  palette: ravandHotkeys.commandPalette,
  newChat: hotkey('Mod+Shift+O'),
  sidebar: ravandHotkeys.toggleSidebar,
  panel: hotkey('Mod+\\'),
  selectMode: hotkey('V'),
} as const satisfies Record<string, ShellHotkey>

export const SHORTCUT_GROUP = tx('اسکچ', 'Sketch')

/** A modal dialog other than `except` is open: the shell's keys leave it alone. */
export function modalOpen(except?: string): boolean {
  return [
    ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
  ].some(
    (dialog) =>
      !(except && dialog.matches(except)) &&
      dialog.getAttribute('aria-modal') !== 'false' &&
      dialog.getClientRects().length > 0,
  )
}
