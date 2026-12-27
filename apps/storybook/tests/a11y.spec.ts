import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { openStory, stories, themes } from './stories'

/**
 * axe on every story, light and dark, with no exceptions.
 *
 * The UI stories render shadcn's official examples. What breaks a rule in one of them (an icon-only
 * button without a label) is fixed in packages/ui/patches/examples, for the docs too.
 */
test.describe.configure({ mode: 'parallel' })

for (const story of stories) {
  for (const theme of themes) {
    test(`${story.title} / ${story.name} / ${theme}`, async ({ page }) => {
      await openStory(page, story.id, theme)
      const { violations } = await new AxeBuilder({
        page: page as unknown as ConstructorParameters<
          typeof AxeBuilder
        >[0]['page'],
      })
        .include('#storybook-root')
        .analyze()
      expect(
        violations.map(
          (v) =>
            `${v.id}: ${v.help} — ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        ),
      ).toEqual([])
    })
  }
}
