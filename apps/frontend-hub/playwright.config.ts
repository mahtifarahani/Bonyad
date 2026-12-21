import { defineConfig, devices } from '@playwright/test'

const PORT = 4176

/** The hub against its build (`pnpm build` first): every page loads, axe passes, content is real. */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [
        ['junit', { outputFile: '../../junit-hub.xml' }],
        ['html', { open: 'never' }],
      ]
    : [['list'], ['html', { open: 'on-failure' }]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, ...devices['Desktop Chrome'] },
  webServer: {
    command: `pnpm exec vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
