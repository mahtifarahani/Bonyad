import { expect, test } from 'vitest'

import { plainTitle } from '../../shared/plain-title.ts'

const examples = [
  ['', ''],
  ['\r\n## Heading\r\nSecond line', 'Heading'],
  ['> > quoted', 'quoted'],
  ['- [x] Completed', 'Completed'],
  ['* [ ] Pending', 'Pending'],
  ['+ [X] Done', 'Done'],
  ['12. Numbered', 'Numbered'],
  ['3) Another', 'Another'],
  [
    '**bold** __strong__ *italic* _emphasis_ ~~removed~~',
    'bold strong italic emphasis removed',
  ],
  [
    'snake_case_name and snake*case*name',
    'snake_case_name and snake*case*name',
  ],
  ['[Link](https://example.test) ![Image](image.png)', 'Link Image'],
  [
    '<https://example.test/path> `inline code`',
    'https://example.test/path inline code',
  ],
  ['```ts\nignored\n```\n# Visible', 'Visible'],
  ['```\nunfinished', ''],
  ['---\n___\n===\n| :--- | ---: |\n| Name | Value |\n| A | B |', 'Name Value'],
  ['<div>Hello <b>world</b></div>', 'Hello world'],
  ['   multiple\t spaces   \nignored', 'multiple spaces'],
  ['`**nested**`', 'nested'],
  ['**_nested_**', 'nested'],
  ['`# Heading`', 'Heading'],
  ['Issue #123 is open', 'Issue #123 is open'],
] as const

test.each(examples)('plainTitle(%j) returns %j', (raw, expected) => {
  expect(plainTitle(raw)).toBe(expected)
  expect(plainTitle(plainTitle(raw))).toBe(expected)
})

test('cuts to 80 Unicode code points without an ellipsis or a split surrogate pair', () => {
  const raw = 'فارسی🙂'.repeat(20)
  const expected = Array.from(raw).slice(0, 80).join('')
  expect(plainTitle(raw)).toBe(expected)
  expect(Array.from(plainTitle(raw))).toHaveLength(80)
  expect(plainTitle(plainTitle(raw))).toBe(expected)
  expect(plainTitle('a'.repeat(79) + ' word')).toBe('a'.repeat(79))
})

test('a long hostile markdown title becomes one clean line', () => {
  const title = plainTitle('# **شرح** `x` [link](u) '.repeat(5))
  expect(title).not.toMatch(/[#*`[\n]/)
  expect(Array.from(title).length).toBeLessThanOrEqual(80)
  expect(title.startsWith('شرح x link')).toBe(true)
})
