import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { Page } from '@playwright/test'

type IndexEntry = { id: string; type: string; title: string; name: string }

/** Every story in the built Storybook; a new component is covered as soon as it has a story. */
export const stories = Object.values(
  (
    JSON.parse(
      readFileSync(
        join(import.meta.dirname, '../storybook-static/index.json'),
        'utf8',
      ),
    ) as { entries: Record<string, IndexEntry> }
  ).entries,
).filter((entry) => entry.type === 'story')

export const themes = ['light', 'dark'] as const

export const directions = ['rtl', 'ltr'] as const

export async function openStory(
  page: Page,
  id: string,
  theme: (typeof themes)[number],
  direction: (typeof directions)[number] = 'rtl',
  locale: string = direction === 'ltr' ? 'en-US' : 'fa-IR',
) {
  await page.goto(
    `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};direction:${direction};locale:${locale};a11y.manual:!true`,
  )
  await page.locator('#storybook-root > *').first().waitFor()
  // Colours transition when the theme class lands; check the final state only.
  await page.addStyleTag({
    content:
      '*, *::before, *::after { transition: none !important; animation: none !important; }',
  })
  if (theme === 'dark')
    await page.locator('html.dark').waitFor({ state: 'attached' })
  await page.locator(`html[dir="${direction}"]`).waitFor({ state: 'attached' })
  await page.locator(`html[lang="${locale}"]`).waitFor({ state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
}
