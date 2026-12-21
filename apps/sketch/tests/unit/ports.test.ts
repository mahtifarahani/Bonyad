import { expect, test } from 'vitest'

import { e2ePort } from '../e2e/ports.ts'

test('every default port keeps its resolved value for default and alternate E2E bases', () => {
  for (const base of [6031, 6131, 6840, 6920, 7000, 7120, 65000]) {
    const actual = Array.from({ length: 39 }, (_, offset) =>
      e2ePort(6031 + offset, String(base)),
    )
    expect(actual).toEqual(
      Array.from({ length: 39 }, (_, offset) => base + offset),
    )
    expect(e2ePort(6057, String(base))).toBe(base + 26)
  }
  expect(() => e2ePort(6137, '7120')).toThrow('outside the default block')
})
