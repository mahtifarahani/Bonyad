const platform =
  typeof navigator === 'undefined'
    ? ''
    : ((navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform)
export const isMac = /mac/i.test(platform)

export type Shortcut = { code: string; mod?: boolean; shift?: boolean }
export const SHORTCUTS = {
  palette: { code: 'KeyK', mod: true },
  newChat: { code: 'KeyO', mod: true, shift: true },
  sidebar: { code: 'KeyB', mod: true },
  panel: { code: 'Backslash', mod: true },
  selectMode: { code: 'KeyV' },
} as const satisfies Record<string, Shortcut>

export function matches(e: KeyboardEvent, s: Shortcut, mac = isMac): boolean {
  return (
    !e.isComposing &&
    e.keyCode !== 229 &&
    !e.altKey &&
    e.code === s.code &&
    e.shiftKey === !!s.shift &&
    (mac ? e.metaKey : e.ctrlKey) === !!s.mod &&
    !(mac ? e.ctrlKey : e.metaKey)
  )
}

export function formatShortcut(s: Shortcut, mac = isMac): string[] {
  return [
    ...(s.mod ? [mac ? '⌘' : 'Ctrl'] : []),
    ...(s.shift ? [mac ? '⇧' : 'Shift'] : []),
    s.code === 'Backslash' ? '\\' : s.code.replace(/^(Key|Digit)/, ''),
  ]
}

export function shortcutText(s: Shortcut, mac = isMac): string {
  return formatShortcut(s, mac).join(mac ? '' : '+')
}
