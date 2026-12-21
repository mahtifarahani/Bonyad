import { expect, test } from 'vitest'

import { validPick, validTextEdit } from '../../src/chat/preview-message.ts'

const ref = {
  file: 'a.tsx',
  line: 3,
  col: 2,
  component: 'Button',
  tag: 'button',
  label: 'دکمه',
}
const pick = (patch: Record<string, unknown> = {}) =>
  ({ type: 'sketch:selected', ref, add: false, ...patch }) as Parameters<
    typeof validPick
  >[0]
const edit = (patch: Record<string, unknown> = {}) =>
  ({
    type: 'sketch:text-edit',
    ref,
    oldText: 'a',
    newText: 'b',
    ...patch,
  }) as Parameters<typeof validTextEdit>[0]

test('a pick needs a well-formed ref and boolean flags', () => {
  expect(validPick(pick())).toBe(true)
  expect(validPick(pick({ replace: true }))).toBe(true)
  expect(validPick(pick({ add: 'yes' }))).toBe(false)
  expect(validPick(pick({ replace: 1 }))).toBe(false)
  expect(validPick(pick({ ref: { ...ref, line: 0 } }))).toBe(false)
  expect(validPick(pick({ ref: { ...ref, file: 'x'.repeat(301) } }))).toBe(
    false,
  )
})

test('a text edit needs a ref and non-empty texts of at most 200 characters', () => {
  expect(validTextEdit(edit())).toBe(true)
  expect(validTextEdit(edit({ oldText: '' }))).toBe(false)
  expect(validTextEdit(edit({ newText: 'x'.repeat(201) }))).toBe(false)
  expect(validTextEdit(edit({ ref: { ...ref, col: 1.5 } }))).toBe(false)
})
