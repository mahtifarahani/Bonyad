import { expect, test } from '@playwright/test'

import { openStory, stories, themes } from './stories'

for (const story of stories) {
  for (const theme of themes) {
    test(`${story.title} / ${story.name} / ${theme}`, async ({ page }) => {
      await openStory(page, story.id, theme)
      await expect(page).toHaveScreenshot(`${story.id}-${theme}.png`, {
        fullPage: true,
      })
    })
  }
}
