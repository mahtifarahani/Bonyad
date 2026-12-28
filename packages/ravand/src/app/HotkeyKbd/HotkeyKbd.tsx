'use client'

import type { ComponentProps } from 'react'

import { Kbd, KbdGroup } from '@bonyad/ui/kbd'
import {
  type formatForDisplay,
  useFormatForDisplay,
} from '@tanstack/react-hotkeys'
import { cn } from 'tailwind-variants'

export interface HotkeyKbdProps extends ComponentProps<typeof KbdGroup> {
  /**
   * A chord (`'Mod+S'`), a sequence (`['G', 'O']`) or a hotkey object, as given to `useHotkey`.
   * An object shows its main hotkey for this platform.
   */
  hotkey: Parameters<typeof formatForDisplay>[0]
}

const CONTROL =
  'button, a, :is([role="button"], [role="link"], [role="tab"], [role="option"], [role^="menuitem"])'

/** Without it a "New order" button is called "New order C". An explicit `aria-hidden` wins. */
function hideInControl(key: HTMLElement | null) {
  const keys = key?.closest('[data-slot="hotkey-kbd"]')
  if (keys && !keys.hasAttribute('aria-hidden') && keys.closest(CONTROL))
    keys.setAttribute('aria-hidden', 'true')
}

/**
 * A shortcut's keycaps for this platform: shadcn `Kbd`s in a `KbdGroup`, one per key (`⌘` `K` on
 * macOS, `Ctrl` `K` elsewhere; a sequence shows its steps in order). Always left to right, even in
 * an RTL panel. Inside a button, link, tab or menu item it hides itself from screen readers, so the
 * control's name stays its own text; put `aria-keyshortcuts` on the control.
 *
 * @example
 * <Button onClick={open} aria-keyshortcuts="Control+K">
 *   جستجو <HotkeyKbd hotkey={ravandHotkeys.commandPalette} />
 * </Button>
 */
export function HotkeyKbd({ hotkey, className, ...props }: HotkeyKbdProps) {
  const formatForDisplay = useFormatForDisplay()
  // A chord gives its keys; a sequence gives its keys step by step.
  const keys = (
    formatForDisplay(hotkey, { parts: true }) as string[] | string[][]
  ).flat()
  return (
    <KbdGroup
      data-slot="hotkey-kbd"
      className={cn('[@media(hover:none)]:hidden', className)}
      {...props}
    >
      {/* Keep `dir="ltr"` inside so logical margins (e.g. `ms-auto`) on `HotkeyKbd` follow the parent's direction. */}
      <span dir="ltr" className="inline-flex items-center gap-[inherit]">
        {keys.map((key, i) => (
          <Kbd key={i} ref={i === 0 ? hideInControl : undefined}>
            {key}
          </Kbd>
        ))}
      </span>
    </KbdGroup>
  )
}
