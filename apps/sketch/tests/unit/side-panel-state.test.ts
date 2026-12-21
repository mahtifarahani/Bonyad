import { expect, test } from 'vitest'

import { panelOpen } from '../../src/chat/side-panel-state'

test('a panel needs an available chat and respects the user closing it', () => {
  expect(panelOpen('a', false, new Set())).toBe(false)
  expect(panelOpen('a', true, new Set())).toBe(true)
  expect(panelOpen('a', true, new Set(['a']))).toBe(false)
  expect(panelOpen(null, true, new Set())).toBe(false)
})
