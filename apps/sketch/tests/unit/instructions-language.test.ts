import { expect, test } from 'vitest'

import { buildInstructions } from '../../server/agent/instructions.ts'

const build = (locale?: 'fa' | 'en') =>
  buildInstructions({ demoDir: '/demo', readRoots: [], vision: false, locale })

test('an English chat talks in English and builds the language the person names', () => {
  const text = build('en')
  expect(text).toContain("## The chat's language: English")
  expect(text).toContain('Otherwise the panel is English')
  expect(text).toContain('build that, whatever language they write in')
  expect(text).toContain('remove\nlocale="en" from it')
})

test('a Persian chat may still ask for an English panel', () => {
  const text = build()
  expect(text).not.toContain("## The chat's language: English")
  expect(text).toContain('Otherwise the panel is Persian')
  expect(text).toContain('add\nlocale="en" to it')
})

test('instructions explain how to build a panel in another language', () => {
  const text = build('en')
  expect(text).toContain('locale="de-DE"')
  expect(text).toContain('strings=')
  expect(text).toContain('uiStrings=')
  expect(text).toContain('useRavandStrings()')
  expect(text).toContain('useLocale()')
})
