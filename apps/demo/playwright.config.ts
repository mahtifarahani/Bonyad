import { defineConfig, devices } from '@playwright/test'

const PORT = 4175

/**
 * The demo panel end to end, against the built app (`pnpm build` first) on its MSW mock API:
 * every recipe (offset and cursor lists, bulk action, form page with server errors, form
 * dialog, tabs, denied route) plus axe on each page.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  reporter: process.env.CI
    ? [
        ['junit', { outputFile: '../../junit-demo.xml' }],
        ['html', { open: 'never' }],
      ]
    : [['list'], ['html', { open: 'on-failure' }]],
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'fa-IR',
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: `pnpm exec vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/orders`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
