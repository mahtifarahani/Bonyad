import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openStory, stories, themes } from './stories'

/**
 * axe on every story, light and dark.
 *
 * The UI stories render shadcn's official examples unchanged, and some of that
 * demo content breaks rules on its own (icon-only buttons without a label,
 * inputs without a label). Those known rule ids are listed per story in
 * a11y-baseline.json. A rule that is not in the baseline fails the test, and so
 * does a baseline entry that no longer happens, so the list only shrinks.
 *
 * Rewrite the baseline: A11Y_UPDATE=1 pnpm test:a11y  (then review the diff).
 */
type Baseline = Record<string, string[]>

const baselinePath = join(import.meta.dirname, 'a11y-baseline.json')
const update = process.env.A11Y_UPDATE === '1'
const baseline: Baseline = existsSync(baselinePath)
  ? JSON.parse(readFileSync(baselinePath, 'utf8'))
  : {}
const found: Baseline = {}

test.describe.configure({ mode: update ? 'serial' : 'parallel' })

for (const story of stories) {
  for (const theme of themes) {
    const key = `${story.id}/${theme}`
    test(`${story.title} / ${story.name} / ${theme}`, async ({ page }) => {
      await openStory(page, story.id, theme)
      const { violations } = await new AxeBuilder({
        page: page as unknown as ConstructorParameters<
          typeof AxeBuilder
        >[0]['page'],
      })
        .include('#storybook-root')
        .analyze()
      const rules = [...new Set(violations.map((v) => v.id))].sort()
      if (update) {
        if (rules.length) found[key] = rules
        return
      }
      const known = baseline[key] ?? []
      const details = violations
        .filter((v) => !known.includes(v.id))
        .map(
          (v) =>
            `${v.id}: ${v.help} — ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        )
      expect(details, 'new accessibility violations').toEqual([])
      expect(
        known.filter((rule) => !rules.includes(rule)),
        'fixed since the baseline: remove these from a11y-baseline.json',
      ).toEqual([])
    })
  }
}

test.afterAll(() => {
  if (!update) return
  const sorted = Object.fromEntries(
    Object.entries(found).sort(([a], [b]) => a.localeCompare(b)),
  )
  writeFileSync(baselinePath, `${JSON.stringify(sorted, null, 2)}\n`)
  execFileSync(join(import.meta.dirname, '../../../node_modules/.bin/oxfmt'), [
    baselinePath,
  ])
})
