import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.STORYBOOK_PORT ?? 6006)
const BASE_URL = `http://127.0.0.1:${PORT}`

/**
 * Both projects run against the static Storybook build (`pnpm build` first).
 *   a11y    axe on every story, light and dark; runs anywhere.
 *   visual  screenshots compared with Linux baselines; run in the Playwright
 *           image (CI), update with `pnpm test:visual:update` in that image.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : undefined,
  timeout: 60_000,
  reporter: process.env.CI
    ? [
        ['junit', { outputFile: '../../junit-storybook.xml' }],
        ['html', { open: 'never' }],
      ]
    : [['list'], ['html', { open: 'on-failure' }]],
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  use: {
    baseURL: BASE_URL,
    locale: 'fa-IR',
    ...devices['Desktop Chrome'],
    viewport: { width: 1024, height: 768 },
  },
  projects: [
    { name: 'a11y', testMatch: /a11y\.spec\.ts/ },
    { name: 'visual', testMatch: /visual\.spec\.ts/ },
    { name: 'interactions', testMatch: /interactions\.spec\.ts$/ },
  ],
  webServer: {
    command: `npx http-server storybook-static -p ${PORT} -a 127.0.0.1 --silent`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
