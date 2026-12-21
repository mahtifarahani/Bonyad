import { afterEach, expect, it, vi } from 'vitest'

import { formatShortcut, matches, SHORTCUTS } from '../../src/lib/shortcuts'

const event = (p: Partial<KeyboardEvent> = {}) =>
  ({
    code: 'KeyK',
    key: 'ن',
    metaKey: true,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    isComposing: false,
    keyCode: 0,
    ...p,
  }) as KeyboardEvent
afterEach(() => vi.unstubAllGlobals())
it('matches physical codes with the platform modifier and exact shift state', () => {
  expect(matches(event(), SHORTCUTS.palette, true)).toBe(true)
  expect(matches(event(), SHORTCUTS.palette, false)).toBe(false)
  expect(
    matches(event({ metaKey: false, ctrlKey: true }), SHORTCUTS.palette, false),
  ).toBe(true)
  for (const p of [
    { isComposing: true },
    { keyCode: 229 },
    { altKey: true },
    { shiftKey: true },
    { ctrlKey: true },
  ])
    expect(matches(event(p), SHORTCUTS.palette, true)).toBe(false)
  expect(
    matches(event({ code: 'KeyO', shiftKey: true }), SHORTCUTS.newChat, true),
  ).toBe(true)
  expect(
    matches(
      event({ code: 'KeyV', metaKey: false }),
      SHORTCUTS.selectMode,
      true,
    ),
  ).toBe(true)
  expect(matches(event({ code: 'KeyV' }), SHORTCUTS.selectMode, true)).toBe(
    false,
  )
})
it('formats keycaps for both platforms', () => {
  expect(formatShortcut(SHORTCUTS.newChat, true)).toEqual(['⌘', '⇧', 'O'])
  expect(formatShortcut(SHORTCUTS.panel, false)).toEqual(['Ctrl', '\\'])
})
