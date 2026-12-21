import { expect, test } from 'vitest'

import { modelLabel } from '../../shared/model-label.ts'

test.each([
  ['fake-1', 'Fake 1'],
  ['vendor/alpha-beta-4-5-20250101', 'Alpha Beta 4.5'],
  ['xyz-2.1-sol', 'XYZ 2.1 Sol'],
  ['acme/zeta_mini', 'Zeta Mini'],
  ['', ''],
  ['one/two/alpha-4-5-2025-01-01', 'Alpha 4.5'],
  ['alpha_20250101', 'Alpha'],
  ['alpha-1-2-beta-3-4', 'Alpha 1.2 Beta 3.4'],
  ['alpha-1-2.3-4', 'Alpha 1 2.3 4'],
  ['--alpha___beta--', 'Alpha Beta'],
  ['bcd-YET-aLPHa-z9', 'BCD YET ALPHa z9'],
  ['vendor/---', 'vendor/---'],
  ['vendor/', 'vendor/'],
])('modelLabel(%j) returns %j', (id, label) => {
  expect(modelLabel(id)).toBe(label)
})
