import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

export const bodyRows = (page: Page) =>
  page.locator('[data-slot="data-table"] tbody tr')
export const search = (page: Page) =>
  Object.fromEntries(new URL(page.url()).searchParams)

export async function expectNoAxeViolations(page: Page) {
  // A sheet that is still fading in has pale text; loops such as a skeleton never end.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
        .map((a) => a.finished),
    ).then(() => undefined),
  )
  const { violations } = await new AxeBuilder({
    page: page as unknown as ConstructorParameters<
      typeof AxeBuilder
    >[0]['page'],
  })
    // Base UI's invisible focus guards: in Safari it gives them a role and no name.
    .exclude('[data-base-ui-focus-guard]')
    .analyze()
  expect(
    violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    ),
  ).toEqual([])
}

/** TanStack Hotkeys' `Mod` in this browser: Playwright's Safari says it is a Mac on every system. */
export const mod = (page: Page) =>
  page.evaluate(() =>
    /mac/i.test(navigator.platform + navigator.userAgent) ? 'Meta' : 'Control',
  )
