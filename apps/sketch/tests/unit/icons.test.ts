import { expect, test } from 'vitest'

import { isTablerIcon, unknownIcons } from '../../server/lint/icons.ts'

test('Tabler names come from the installed package', () => {
  expect(isTablerIcon('IconEdit')).toBe(true)
  expect(isTablerIcon('IconNotARealIcon')).toBe(false)
  expect(isTablerIcon('IconCircleCheckFilled')).toBe(true)
  expect(isTablerIcon('IconNonexistent')).toBe(false)
})

test('only invented names imported from @tabler/icons-react are reported', () => {
  expect(
    unknownIcons(
      "import { IconEdit, IconMadeUp as M, type TablerIcon } from '@tabler/icons-react';\nimport { IconOther } from './icons';",
    ),
  ).toEqual(['IconMadeUp'])
})
