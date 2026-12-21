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

/**
 * A shortcut's keycaps for this platform: shadcn `Kbd`s in a `KbdGroup`, one per key (`⌘` `K` on
 * macOS, `Ctrl` `K` elsewhere; a sequence shows its steps in order). Always left to right, even in
 * an RTL panel. Inside a button, pass `aria-hidden` and put `aria-keyshortcuts` on the button.
 *
 * @example
 * <Button onClick={open} aria-keyshortcuts="Control+K">
 *   جستجو <HotkeyKbd hotkey={ravandHotkeys.commandPalette} aria-hidden />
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
      dir="ltr"
      className={cn('[@media(hover:none)]:hidden', className)}
      {...props}
    >
      {keys.map((key, i) => (
        <Kbd key={i}>{key}</Kbd>
      ))}
    </KbdGroup>
  )
}
