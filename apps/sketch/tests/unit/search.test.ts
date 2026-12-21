import { describe, expect, it } from 'vitest'

import { matchesQuery, normalizeFa } from '../../src/lib/search'

describe('Persian search', () => {
  it.each([
    ['صفحهٔ کوپن‌ها', 'کوپن', true],
    ['پیش‌نمایش', 'پیش نمایش', true],
    ['كد ۱۲', 'کد 12', true],
    ['کوپن', 'کالا', false],
    ['هر عنوانی', '', true],
  ])('matchesQuery(%s, %s) is %s', (title, query, expected) => {
    expect(matchesQuery(title, query)).toBe(expected)
  })

  it('normalizes Arabic letters, both digit sets, case and whitespace', () => {
    expect(normalizeFa('  يى ك ۰۱۲۳۴۵۶۷۸۹ ٠١٢٣٤٥٦٧٨٩ ABC\tپیش‌نمایش  ')).toBe(
      'یی ک 0123456789 0123456789 abc پیش نمایش',
    )
  })

  it('requires every token, irrespective of order', () => {
    expect(matchesQuery('صفحه کد ۱۲', '12 صفحه')).toBe(true)
    expect(matchesQuery('صفحه کد ۱۲', '12 کالا')).toBe(false)
    expect(matchesQuery('', ' \t‌ ')).toBe(true)
  })
})
