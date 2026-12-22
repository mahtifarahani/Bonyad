import { readFileSync } from 'node:fs'

import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = [
  ['/', 'Bonyad'],
  ['/components', 'Components'],
  ['/ravand', 'Ravand recipes'],
  ['/brandbook', 'Brandbook'],
  ['/configs', 'Configs'],
  ['/wiki', 'Wiki'],
  ['/wiki/ravand', '@bonyad/ravand'],
  ['/wiki/ravand-mcp', '@bonyad/ravand-mcp'],
  ['/wiki/ai-layer', 'AI layer'],
  ['/wiki/evals', '@bonyad/evals'],
] as const

for (const [path, heading] of pages) {
  test(`${path} loads and passes axe`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path)
    await expect(
      page.getByRole('heading', { level: 1, name: heading }),
    ).toBeVisible()
    const { violations } = await new AxeBuilder({
      page: page as unknown as ConstructorParameters<
        typeof AxeBuilder
      >[0]['page'],
    }).analyze()
    expect(
      violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
      ),
    ).toEqual([])
    expect(errors).toEqual([])
  })
}

test('the Ravand page shows the demo’s real files', async ({ page }) => {
  await page.goto('/ravand')
  await expect(
    page.getByText('apps/demo/src/modules/Orders/ListPage.tsx').first(),
  ).toBeVisible()
  await expect(
    page.locator('pre[aria-label="apps/demo/src/main.tsx"]').first(),
  ).toContainText('RouterProvider')
})

test('the brandbook reads the theme file', async ({ page }) => {
  const theme = readFileSync(
    new URL('../../../packages/ui/src/styles/theme.css', import.meta.url),
    'utf8',
  )
  const primary = /--primary: ([^;]+);/.exec(theme)![1]
  await page.goto('/brandbook')
  await expect(
    page.getByRole('button', { name: `Light ${primary}` }).first(),
  ).toBeVisible()
})

test('the components page filters', async ({ page }) => {
  await page.goto('/components')
  await page.getByRole('searchbox', { name: 'Filter components' }).fill('date')
  const items = page.getByRole('listitem')
  await expect(
    items.filter({ hasText: '@bonyad/ui/date-picker' }),
  ).toBeVisible()
  await expect(items.filter({ hasText: '@bonyad/ui/button' })).toHaveCount(0)
})
