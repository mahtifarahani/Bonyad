import {
  type BrowserContextOptions,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test'

/**
 * Every overlay, alone and inside Ravand's `FormDialog`, on a touch phone and a computer with a
 * short window, in both reading directions. Against the built Storybook, because a minifier can
 * break what works in development. Whatever the overlay:
 *
 *  - it lies inside the window, and on a phone it is a full-width drawer at the bottom;
 *  - its last item can be scrolled to;
 *  - Escape, or a press beside it, closes it and nothing under it, and focus goes back.
 */
type Overlay = {
  /** The `data-testid` of its trigger in `src/stories/tests/overlays.stories.tsx`. */
  name: string
  popup: string
  /** The last thing in the popup. */
  last?: string
  open?: 'right-click' | 'hover' | 'type'
  /** Stays beside its trigger on a phone (AGENTS.md); a hover card and a tooltip need a mouse. */
  onPhone?: 'beside'
  /** Ravand's `field.AsyncCombobox`: only in the form. */
  inForm?: boolean
  /** Opened from code by its button, which Safari doesn't focus on a press. */
  byCode?: boolean
  /** A question on a computer waits for its answer. */
  asks?: boolean
}

const OPTION = ':text-is("Option 40")'
const END = ':text-is("The end")'

const OVERLAYS: Overlay[] = [
  { name: 'dialog', popup: 'dialog-content', last: END },
  { name: 'short-dialog', popup: 'dialog-content', last: END },
  { name: 'sheet', popup: 'dialog-content', last: END },
  { name: 'drawer', popup: 'drawer-content', last: END },
  {
    name: 'alert-dialog',
    popup: 'alert-dialog-content',
    last: END,
    asks: true,
  },
  {
    name: 'confirm',
    popup: 'alert-dialog-content',
    last: END,
    asks: true,
    byCode: true,
  },
  { name: 'dropdown-menu', popup: 'menu-content' },
  { name: 'context-menu', popup: 'menu-content', open: 'right-click' },
  { name: 'menubar', popup: 'menu-content' },
  { name: 'navigation-menu', popup: 'navigation-menu-viewport', last: END },
  { name: 'popover', popup: 'popover-content', last: END },
  { name: 'select', popup: 'select-content' },
  { name: 'combobox', popup: 'combobox-content' },
  { name: 'combobox-multiple', popup: 'combobox-content' },
  { name: 'combobox-button', popup: 'combobox-content' },
  { name: 'async-combobox', popup: 'combobox-content', inForm: true },
  { name: 'autocomplete', popup: 'autocomplete-content' },
  { name: 'token-input', popup: 'combobox-content' },
  {
    name: 'trigger-menu',
    popup: 'trigger-menu-content',
    open: 'type',
    onPhone: 'beside',
  },
  {
    name: 'date-picker',
    popup: 'popover-content',
    last: '[role="grid"] tr:last-child td:last-child',
  },
  {
    name: 'date-range-picker',
    popup: 'popover-content',
    last: '[data-slot="button"] >> nth=-1',
  },
  { name: 'color-picker', popup: 'popover-content', last: 'input >> nth=-1' },
  { name: 'command', popup: 'dialog-content', byCode: true },
  {
    name: 'tour',
    popup: 'popover-content',
    last: END,
    asks: true,
    byCode: true,
  },
]

type Device = {
  name: string
  phone: boolean
  touch: boolean
  use: BrowserContextOptions
}

const DEVICES: Device[] = [
  {
    name: 'touch phone',
    phone: true,
    touch: true,
    use: {
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    },
  },
  {
    name: 'narrow window with a mouse',
    phone: true,
    touch: false,
    use: { viewport: { width: 390, height: 844 } },
  },
  {
    name: 'computer',
    phone: false,
    touch: false,
    // Shorter than a month of a calendar above or below a button in the middle.
    use: { viewport: { width: 1280, height: 500 } },
  },
]

const FORM = 'Form dialog'

async function openPage(page: Page, story: string, direction: 'ltr' | 'rtl') {
  const locale = direction === 'rtl' ? 'fa-IR' : 'en-US'
  await page.goto(
    `/iframe.html?id=tests-overlays--${story}&viewMode=story&globals=theme:light;direction:${direction};locale:${locale};a11y.manual:!true`,
  )
  await page.locator(`html[dir="${direction}"]`).waitFor({ state: 'attached' })
  await page.locator('#storybook-root button').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

/** Waits until an element stays where it is, as UI SDK moves some overlays from JavaScript. */
async function settle(target: Locator) {
  await target.evaluate(async (el) => {
    let last = ''
    let still = 0
    const end = performance.now() + 4000
    while (still < 8 && performance.now() < end) {
      await new Promise(requestAnimationFrame)
      const { x, y, width, height } = el.getBoundingClientRect()
      const now = [x, y, width, height].map(Math.round).join()
      still = now === last ? still + 1 : 0
      last = now
    }
  })
}

async function open(
  page: Page,
  { open: how, popup }: Overlay,
  trigger: Locator,
  scope: Page | Locator,
  touch: boolean,
) {
  await trigger.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  if (how === 'right-click') {
    // A long press, as the browser reports it.
    if (touch)
      await trigger.dispatchEvent('contextmenu', { clientX: 60, clientY: 400 })
    else await trigger.click({ button: 'right' })
  } else {
    await (touch ? trigger.tap() : trigger.click())
    if (how === 'type') await page.keyboard.type('@')
  }
  const content = scope.locator(`[data-slot="${popup}"]`).last()
  await expect(content).toBeVisible()
  await settle(content)
  return content
}

const boxOf = (target: Locator) =>
  target.evaluate((el) => {
    const { left, top, right, bottom } = el.getBoundingClientRect()
    // Browsers leave fractions of a pixel after a slide. `+ 0` turns -0 into 0.
    const px = (value: number) => Math.round(value) + 0
    return {
      left: px(left),
      top: px(top),
      right: px(document.documentElement.clientWidth - right),
      bottom: px(window.innerHeight - bottom),
    }
  })

/** Whether a finger or a mouse would hit an element, near its top and near its bottom. */
const isHit = (target: Locator) =>
  target.evaluate((el) => {
    const { left, top, width, height } = el.getBoundingClientRect()
    return [0.1, 0.9].every((part) => {
      const hit = document.elementFromPoint(
        left + width / 2,
        top + height * part,
      )
      return !!hit && (el.contains(hit) || hit.contains(el))
    })
  })

/** Scrolls until an element shows. Firefox scrolls a page at most for one turn of the wheel. */
async function scrollTo(
  page: Page,
  popup: Locator,
  target: Locator,
  touch: boolean,
) {
  if (await isHit(target)) return
  let before = ''
  for (let turn = 0; turn < 10; turn += 1) {
    // A finger moves a list less than a wheel does, so it goes on until the list's end.
    const now = JSON.stringify(await boxOf(target))
    if (touch ? now === before : await isHit(target)) return
    before = now
    await scrollDown(page, popup, touch)
    // The list runs on for a moment after the finger leaves it.
    if (touch) await settle(target)
  }
}

/** Scrolls as a person does, with a finger or a wheel over the middle of the popup. */
async function scrollDown(page: Page, popup: Locator, touch: boolean) {
  const box = (await popup.boundingBox())!
  const x = Math.round(box.x + box.width / 2)
  const y = Math.round(box.y + box.height * 0.6)
  if (!touch) {
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, 3000)
  } else {
    const cdp = await page.context().newCDPSession(page)
    // Finger by finger: `Input.synthesizeScrollGesture` sends no move in headless Chromium on Linux.
    const finger = (type: 'touchStart' | 'touchMove', at: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: [{ x, y: at }],
      })
    const up = Math.min(400, y - 8)
    await finger('touchStart', y)
    for (let step = 1; step <= 10; step += 1) {
      await finger('touchMove', y - (up * step) / 10)
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await cdp.detach()
  }
  await settle(popup)
}

for (const device of DEVICES)
  for (const direction of ['ltr', 'rtl'] as const)
    for (const nested of [false, true])
      test.describe(`${device.name}, ${direction}, ${nested ? 'in a form dialog' : 'alone'}`, () => {
        const { phone, touch } = device
        test.skip(
          ({ browserName }) =>
            browserName !== 'chromium' &&
            (touch || !nested || direction === 'ltr'),
          'Playwright swipes in Chromium only; the other browsers run the hardest case',
        )
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { isMobile, ...use } = device.use
        test.use(touch ? device.use : use)

        for (const overlay of OVERLAYS.filter(
          ({ inForm }) => nested || !inForm,
        ))
          test(overlay.name, async ({ page, browserName }) => {
            await openPage(page, nested ? 'in-form-dialog' : 'alone', direction)
            const form = page.getByRole('dialog', { name: FORM })
            if (nested) {
              const button = page.locator('#storybook-root button').first()
              await (touch ? button.tap() : button.click())
              await expect(form).toBeVisible()
              await settle(form)
            }
            // Ravand renders a confirm beside the form, not in it.
            const scope = nested && overlay.name !== 'confirm' ? form : page
            const trigger = overlay.inForm
              ? page.getByRole('combobox', { name: 'AsyncCity' })
              : (nested ? form : page).getByTestId(overlay.name)
            const popups = scope.locator(
              `[data-slot="${overlay.popup}"]:visible`,
            )

            const expectClosed = async (by: string) => {
              await expect(popups, `${by} closes it`).toHaveCount(0)
              if (nested)
                await expect(form, `${by} leaves the form`).toBeVisible()
            }

            const popup = await open(page, overlay, trigger, scope, touch)
            const expectInside = async (when: string) => {
              const box = await boxOf(popup)
              for (const [side, gap] of Object.entries(box))
                expect
                  .soft(gap, `${side} edge ${when}`)
                  .toBeGreaterThanOrEqual(0)
              if (phone && overlay.onPhone !== 'beside')
                expect
                  .soft(box, `a full-width drawer ${when}`)
                  .toMatchObject({ left: 0, right: 0, bottom: 0 })
            }
            await expectInside('when it opens')

            const last = popup.locator(overlay.last ?? OPTION).last()
            // With nothing to scroll in the popup, the wheel would move the page under it.
            await scrollTo(page, popup, last, touch)
            await expect
              .soft(last, 'its last item')
              .toBeInViewport({ ratio: 0.9 })
            expect
              .soft(await isHit(last), 'its last item can be pressed')
              .toBe(true)
            await expectInside('after a scroll')

            await page.keyboard.press('Escape')
            await expectClosed('Escape')
            if (overlay.byCode && browserName === 'webkit')
              await expect
                .soft(
                  form.locator(':focus').or(form.and(page.locator(':focus'))),
                )
                .toHaveCount(1)
            else if (overlay.open !== 'right-click')
              await expect
                .soft(trigger, 'focus after Escape')
                .toBeFocused({ timeout: 2000 })

            if (overlay.asks && !phone) return
            if (overlay.open === 'type') await trigger.fill('')
            const again = await open(page, overlay, trigger, scope, touch)
            const { left } = await boxOf(again)
            if (touch) await page.touchscreen.tap(195, 12)
            else await page.mouse.click(phone || left > 20 ? 4 : 1276, 4)
            await expectClosed('a press beside it')
          })

        test('submenu', async ({ page }) => {
          await openPage(page, nested ? 'in-form-dialog' : 'alone', direction)
          const form = page.getByRole('dialog', { name: FORM })
          if (nested) {
            const button = page.locator('#storybook-root button').first()
            await (touch ? button.tap() : button.click())
            await settle(form)
          }
          const menus = page.locator('[data-slot="menu-content"]:visible')
          const menu = await open(
            page,
            { name: 'submenu', popup: 'menu-content' },
            page.getByTestId('submenu'),
            page,
            touch,
          )
          const more = menu.getByText('More')
          await (touch ? more.tap() : more.click())
          await expect(menus).toHaveCount(2)
          const last = page.locator(OPTION).last()
          await settle(menus.last())
          await scrollTo(
            page,
            phone ? menus.first() : menus.last(),
            last,
            touch,
          )
          await expect(last).toBeInViewport({ ratio: 0.9 })
          expect(await isHit(last)).toBe(true)

          await page.keyboard.press('Escape')
          await expect(menus, 'Escape closes the submenu only').toHaveCount(1)
          await page.keyboard.press('Escape')
          await expect(menus).toHaveCount(0)
          await expect(page.getByTestId('submenu')).toBeFocused()
          if (nested) await expect(form).toBeVisible()
        })
      })

test.describe('leaving a field with Tab', () => {
  test.skip(
    ({ browserName }) => browserName === 'webkit',
    'Safari skips buttons',
  )
  for (const { name, touch, use } of DEVICES.filter((d) => !d.touch))
    for (const [field, next] of [
      // After a drawer, Chromium stops at the field's own button first.
      [
        'combobox',
        (page) =>
          page
            .getByTestId('combobox-multiple')
            .or(page.getByRole('button', { name: 'Show options' })),
      ],
      ['autocomplete', (page) => page.getByTestId('token-input')],
      ['token-input', (page) => page.getByTestId('trigger-menu')],
    ] satisfies [string, (page: Page) => Locator][])
      test(`${field}, ${name}`, async ({ page }) => {
        await page.setViewportSize(use.viewport!)
        await openPage(page, 'alone', 'ltr')
        const overlay = OVERLAYS.find((item) => item.name === field)!
        const popup = await open(
          page,
          overlay,
          page.getByTestId(field),
          page,
          touch,
        )
        await page.keyboard.press('Tab')
        await expect(popup).toBeHidden()
        // Nothing brings it back once the drawer has gone.
        await page.waitForTimeout(400)
        await expect(next(page).and(page.locator(':focus'))).toHaveCount(1)
      })
})

test('a popover stays in the window when its button moves', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 500 })
  await openPage(page, 'alone', 'ltr')
  const overlay = OVERLAYS.find((item) => item.name === 'date-picker')!
  const trigger = page.getByTestId('date-picker')
  const popup = await open(page, overlay, trigger, page, false)
  for (const by of [90, -120]) {
    // As when a message shows, or goes, above the field: no scroll and no resize.
    await trigger.evaluate((el, px) => {
      Object.assign((el as HTMLElement).style, {
        position: 'relative',
        top: `${px}px`,
      })
    }, by)
    await settle(popup)
    const { top, bottom } = await boxOf(popup)
    expect(top, `moved by ${by}`).toBeGreaterThanOrEqual(0)
    expect(bottom, `moved by ${by}`).toBeGreaterThanOrEqual(0)
  }
})

/** How much of the window an on-screen keyboard covers. Playwright has none, so the page is told. */
const KEYBOARD = 336

test.describe('with the on-screen keyboard', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'touch only')
  test.use(DEVICES[0]!.use)

  for (const name of [
    'combobox',
    'combobox-multiple',
    'combobox-button',
    'async-combobox',
    'autocomplete',
    'token-input',
  ])
    test(name, async ({ page }) => {
      const overlay = OVERLAYS.find((item) => item.name === name)!
      await page.addInitScript(() => {
        const viewport = window.visualViewport!
        let covered = 0
        Object.defineProperty(viewport, 'height', {
          get: () => window.innerHeight - covered,
        })
        Object.assign(window, {
          coverWindow(px: number) {
            covered = px
            viewport.dispatchEvent(new Event('resize'))
          },
        })
      })
      await openPage(page, 'in-form-dialog', 'rtl')
      await page.locator('#storybook-root button').first().tap()
      const form = page.getByRole('dialog', { name: FORM })
      await settle(form)
      const trigger = overlay.inForm
        ? page.getByRole('combobox', { name: 'AsyncCity' })
        : form.getByTestId(name)
      const popup = await open(page, overlay, trigger, form, true)
      await popup.locator('input').first().tap()
      await page.evaluate(
        (px) =>
          (window as unknown as { coverWindow(px: number): void }).coverWindow(
            px,
          ),
        KEYBOARD,
      )
      await settle(popup)

      const box = await boxOf(popup)
      expect.soft(box.top).toBeGreaterThanOrEqual(0)
      expect.soft(box.bottom, 'above the keyboard').toBe(KEYBOARD)
      await expect(popup.locator('input').first()).toBeInViewport({ ratio: 1 })
      const last = popup.locator(OPTION).last()
      await scrollTo(page, popup, last, true)
      expect.soft(await isHit(last)).toBe(true)
      expect((await boxOf(last)).bottom).toBeGreaterThanOrEqual(KEYBOARD)

      await popup.locator('input').first().fill('Option 7')
      const found = popup.locator(':text-is("Option 7")').last()
      await expect(found).toBeVisible()
      // `AsyncCombobox` waits for a pause in the typing.
      await expect.poll(() => isHit(found)).toBe(true)
    })
})
