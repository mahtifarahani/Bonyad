import { expect, test } from 'vitest'

import { compactView } from '../../server/preview/browser.ts'

test('the 4 KB cap preserves Unicode code points and marks the cut', () => {
  const view = compactView('- paragraph: ' + 'تیکت 🟢 '.repeat(1000), [])
  expect(Buffer.byteLength(view)).toBeLessThanOrEqual(4096)
  expect(view).toContain('تیکت 🟢')
  expect(view).not.toContain('�')
  expect(view).toBe(Buffer.from(view).toString('utf8'))
  expect(view).toMatch(/\n\[cut\]$/)
})

test('compaction removes header controls and aggregate row names, not zero cells or row actions', () => {
  const snapshot = `- table:
  - row "شناسه مرتب کردن":
    - columnheader "شناسه مرتب کردن":
      - text: شناسه
      - button "مرتب کردن"
      - text: "0"
  - row "0":
    - cell "0"
    - cell:
      - button "EditIcon"`
  expect(
    compactView(snapshot, [
      {
        headers: [{ text: 'شناسه', cut: false }],
        rows: 1,
        horizontalScroll: false,
      },
    ]),
  ).toBe(`- table:
 - row:
  - columnheader "شناسه"
 - row:
  - cell "0"
  - cell:
   - button "EditIcon"`)
})
