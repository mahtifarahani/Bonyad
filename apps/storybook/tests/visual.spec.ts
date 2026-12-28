import { expect, test } from '@playwright/test'

import { openStory, stories, themes } from './stories'

// `no-screenshot` marks a page that only a test uses.
for (const story of stories.filter(
  ({ tags }) => !tags?.includes('no-screenshot'),
)) {
  for (const theme of themes) {
    test(`${story.title} / ${story.name} / ${theme}`, async ({ page }) => {
      // shadcn's calendar example opens on the current month; the screenshots stay in one.
      await page.clock.setFixedTime(new Date('2026-12-01T09:00:00Z'))
      await openStory(page, story.id, theme)
      await expect(page).toHaveScreenshot(`${story.id}-${theme}.png`, {
        fullPage: true,
      })
    })
  }
}
