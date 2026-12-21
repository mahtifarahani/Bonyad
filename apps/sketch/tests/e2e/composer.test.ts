import type * as ReactModule from 'react'
import type * as ClientModule from 'react-dom/client'
import type * as ComposerModule from '../../src/chat/Composer'
import type * as AttachbuttonModule from '../../src/chat/AttachButton'
import type * as UseAttachmentsModule from '../../src/chat/use-attachments'
import type * as _ReactModule from 'motion/react'
import type * as TooltipModule from '@bonyad/ui/tooltip'
import type { Browser, Page } from 'playwright'

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
} from 'vitest'

import { launchBrowser, startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let browser: Browser
let page: Page
const field = () => page.getByPlaceholder('صفحه‌ای را که می‌خواهید توصیف کنید…')

// Exercise CH2's real components without taking over CH3's start-screen routing.
async function mount(variant: 'start' | 'docked') {
  await page.goto(server.origin)
  await page.evaluate(async (variant) => {
    const load = new Function('path', 'return import(path)') as <T>(
      path: string,
    ) => Promise<T>
    const resources = performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
    const dependency = (name: string) =>
      resources.find((url) => url.includes(`/${name}.js?`))!
    const React = (
      await load<{ default: typeof ReactModule }>(dependency('react'))
    ).default
    const { createRoot } = (
      await load<{ default: typeof ClientModule }>(
        dependency('react-dom_client'),
      )
    ).default
    const { Composer } = await load<typeof ComposerModule>('/chat/Composer.tsx')
    const { AttachButton } = await load<typeof AttachbuttonModule>(
      '/chat/AttachButton.tsx',
    )
    const { useAttachments } = await load<typeof UseAttachmentsModule>(
      '/chat/use-attachments.ts',
    )
    const { LazyMotion, MotionConfig, domMax } = await load<
      typeof _ReactModule
    >(dependency('motion_react'))
    // @bonyad/ui runs from source: reuse the URL the app loaded, so both share one module.
    const { TooltipProvider } = await load<typeof TooltipModule>(
      resources.find((url) => url.includes('/components/ui/tooltip.tsx'))!,
    )
    function Harness() {
      const [value, onValueChange] = React.useState('')
      const [id, setId] = React.useState<string | null>(null)
      const creating = React.useRef<Promise<string> | null>(null)
      const ensureId = () => {
        creating.current ??= fetch('/api/sessions', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ model: 'fake-1' }),
        })
          .then((response) => response.json())
          .then((session) => {
            setId(session.id)
            return session.id
          })
        return creating.current
      }
      const files = useAttachments(id, { running: false, ensureId })
      return React.createElement(Composer, {
        variant,
        value,
        onValueChange,
        running: false,
        chips: files.chips,
        toolbar: React.createElement(AttachButton, { onFiles: files.onFiles }),
        onPaste: files.onPaste,
        dragging: files.dragging,
        onSend: async (text: string) => {
          const chatId = await ensureId()
          await fetch(`/api/sessions/${chatId}/messages`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ text }),
          })
        },
      })
    }
    document.getElementById('root')!.remove()
    const host = document.createElement('div')
    document.body.append(host)
    createRoot(host).render(
      React.createElement(
        MotionConfig,
        { reducedMotion: 'always' },
        React.createElement(
          LazyMotion,
          { features: domMax, strict: true },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(Harness),
          ),
        ),
      ),
    )
  }, variant)
  await field().waitFor()
}

beforeAll(async () => {
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  browser = await launchBrowser()
})
beforeEach(async () => {
  page = await browser.newPage()
  page.setDefaultTimeout(5000)
})
afterEach(async () => {
  await page?.close()
})
afterAll(async () => {
  await browser?.close()
  await server?.stop()
})

test('composer ignores Enter while composing', async () => {
  let messages = 0
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/messages'))
      messages++
  })
  for (const variant of ['start', 'docked'] as const) {
    await mount(variant)
    await field().fill('شرح فارسی')
    for (const event of [{ isComposing: true }, { keyCode: 229 }]) {
      await field().dispatchEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        ...event,
      })
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      expect(await field().inputValue()).toBe('شرح فارسی')
      expect(messages).toBe(0)
    }
    await field().press('Shift+Enter')
    expect(await field().inputValue()).toBe('شرح فارسی\n')
    await field().press('Control+Enter')
    await expect.poll(() => messages).toBe(1)
    await expect.poll(() => field().inputValue()).toBe('')
    messages = 0
  }
})

test('an upload shows an uploading chip, then the file chip', async () => {
  await mount('docked')
  let release!: () => void
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/api/sessions/*/files', async (route) => {
    if (route.request().method() === 'POST') await held
    await route.continue()
  })
  await page.locator('input[type=file]').setInputFiles({
    name: 'brief.md',
    mimeType: 'text/plain',
    buffer: Buffer.from('A brief'),
  })
  const tiles = page.getByTestId('composer-tiles').locator('li')
  const chip = tiles.and(page.locator('[data-state="done"]'))
  const pending = tiles.and(page.locator('[data-state="uploading"]'))
  try {
    await expect.poll(() => pending.count()).toBe(1)
    expect(
      await pending.getByRole('button', { name: 'حذف', exact: true }).count(),
    ).toBe(0)
    expect(await chip.count()).toBe(0)
  } finally {
    release()
  }
  await expect.poll(() => chip.count()).toBe(1)
  expect(await chip.getByText('brief.md', { exact: true }).count()).toBe(1)
  expect(
    await chip.getByRole('button', { name: 'حذف', exact: true }).count(),
  ).toBe(1)
})

test('a Figma link pasted on / creates the draft session once and shows its chip', async () => {
  let creates = 0
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/sessions'
    )
      creates++
  })
  await page.route('**/api/sessions/*/files/figma', async (route) => {
    const id = new URL(route.request().url()).pathname.split('/')[3]
    await page.route(`**/api/sessions/${id}/files`, (route) =>
      route.fulfill({
        json: [
          {
            id: 'frame',
            name: 'Reference frame',
            kind: 'figma',
            size: 2048,
            addedAt: Date.now(),
            announcedTurn: null,
          },
        ],
      }),
    )
    await route.fulfill({ json: {} })
  })
  await mount('start')
  await field().fill('Keep my draft')
  for (let i = 0; i < 2; i++) {
    await field().evaluate((element) => {
      const data = new DataTransfer()
      data.setData(
        'text/plain',
        'https://www.figma.com/design/ExampleFile/Reference?node-id=1-2',
      )
      element.dispatchEvent(
        new ClipboardEvent('paste', {
          clipboardData: data,
          bubbles: true,
          cancelable: true,
        }),
      )
    })
  }
  await page
    .getByTestId('composer-tiles')
    .getByText('Reference frame', { exact: true })
    .waitFor()
  expect(creates).toBe(1)
  expect(new URL(page.url()).pathname).toBe('/')
  expect(await field().inputValue()).toBe('Keep my draft')
})
