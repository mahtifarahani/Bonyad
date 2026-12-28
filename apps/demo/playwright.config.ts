import { defineConfig, devices } from '@playwright/test'

// A second run beside this one: another port, another build folder, and no Vite lock (below).
const PORT = Number(process.env.DEMO_PORT ?? 4175)
const OUT_DIR = process.env.DEMO_OUT_DIR ?? 'dist'
const viewport = { width: 1280, height: 900 }

/**
 * The demo panel end to end, against the built app (`pnpm build` first) on its MSW mock API:
 * every recipe (offset and cursor lists, bulk action, form page with server errors, form
 * dialog, tabs, denied route) plus axe on each page, in Chromium, Firefox and WebKit.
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
    // The demo opens in English; these tests read its Persian side.
    storageState: {
      cookies: [],
      origins: [
        {
          origin: `http://127.0.0.1:${PORT}`,
          localStorage: [{ name: 'bonyad-demo-locale', value: 'fa' }],
        },
      ],
    },
    viewport,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport } },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport,
        // CI's container has no mouse, so Firefox says `hover: none` there and the panel hides its
        // shortcut keys. This is a computer with a mouse: fine (2) + hover (4).
        launchOptions: {
          firefoxUserPrefs: {
            'ui.primaryPointerCapabilities': 6,
            'ui.allPointerCapabilities': 6,
          },
        },
      },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], viewport, deviceScaleFactor: 1 },
    },
  ],
  webServer: {
    command: `pnpm exec vite preview --outDir ${OUT_DIR} --port ${PORT} --strictPort --bypass-lock --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/orders`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
