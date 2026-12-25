import { expect, type Locator, test } from '@playwright/test'

import { openStory } from './stories'

const modKey = process.platform === 'darwin' ? 'Meta' : 'Control'

async function rect(locator: Locator) {
  const box = (await locator.boundingBox())!
  return {
    left: box.x,
    right: box.x + box.width,
    top: box.y,
    bottom: box.y + box.height,
    width: box.width,
    height: box.height,
  }
}

for (const direction of ['rtl', 'ltr'] as const) {
  test(`InputOTP (${direction}): Persian & Arabic typing, paste, replace while full, LTR order, borders, alignment & keyboard`, async ({
    page,
  }) => {
    await openStory(
      page,
      'bonyad-inputotp--controlled-digits',
      'light',
      direction,
    )

    const label = page.locator('[data-slot="field-label"]')
    const input = page.locator('input[data-input-otp]')
    const slots = page.locator('[data-slot="input-otp-slot"]')
    const groups = page.locator('[data-slot="input-otp-group"]')
    const separator = page.locator('[data-slot="input-otp-separator"]')

    await expect(slots).toHaveCount(6)

    // 1. Visual LTR order: slot 0 is leftmost, separator sits between group 0 and group 1, slot 5 is rightmost.
    const boxes = await Promise.all(
      Array.from({ length: 6 }, (_, i) => rect(slots.nth(i))),
    )
    for (let i = 0; i < 5; i++) {
      expect(boxes[i].left).toBeLessThan(boxes[i + 1].left)
    }
    const g0 = await rect(groups.nth(0))
    const sep = await rect(separator)
    const g1 = await rect(groups.nth(1))
    expect(g0.right).toBeLessThanOrEqual(sep.left + 1)
    expect(sep.right).toBeLessThanOrEqual(g1.left + 1)

    // 2. Rounded corners & borders of first/last slot in each group match LTR visual edges.
    const firstStyle = await slots.nth(0).evaluate((el) => {
      const cs = getComputedStyle(el)
      return {
        tl: parseFloat(cs.borderTopLeftRadius),
        bl: parseFloat(cs.borderBottomLeftRadius),
        tr: parseFloat(cs.borderTopRightRadius),
        br: parseFloat(cs.borderBottomRightRadius),
        blw: parseFloat(cs.borderLeftWidth),
        brw: parseFloat(cs.borderRightWidth),
      }
    })
    const lastStyle = await slots.nth(2).evaluate((el) => {
      const cs = getComputedStyle(el)
      return {
        tl: parseFloat(cs.borderTopLeftRadius),
        bl: parseFloat(cs.borderBottomLeftRadius),
        tr: parseFloat(cs.borderTopRightRadius),
        br: parseFloat(cs.borderBottomRightRadius),
        blw: parseFloat(cs.borderLeftWidth),
        brw: parseFloat(cs.borderRightWidth),
      }
    })
    expect(firstStyle.tl).toBeGreaterThan(0)
    expect(firstStyle.bl).toBeGreaterThan(0)
    expect(firstStyle.tr).toBe(0)
    expect(firstStyle.br).toBe(0)
    expect(firstStyle.blw).toBeGreaterThan(0)
    expect(firstStyle.brw).toBeGreaterThan(0)

    expect(lastStyle.tr).toBeGreaterThan(0)
    expect(lastStyle.br).toBeGreaterThan(0)
    expect(lastStyle.tl).toBe(0)
    expect(lastStyle.bl).toBe(0)
    expect(lastStyle.brw).toBeGreaterThan(0)

    // 3. Whole group aligns with the text side of the page (right in RTL, left in LTR).
    const fieldBox = await rect(page.locator('[data-slot="field"]'))
    const labelBox = await rect(label)
    if (direction === 'rtl') {
      expect(Math.abs(g1.right - fieldBox.right)).toBeLessThan(4)
      expect(Math.abs(labelBox.right - fieldBox.right)).toBeLessThan(4)
    } else {
      expect(Math.abs(g0.left - fieldBox.left)).toBeLessThan(4)
      expect(Math.abs(labelBox.left - fieldBox.left)).toBeLessThan(4)
    }

    // 4. Real keyboard typing of Persian + Arabic digits with pattern={REGEXP_ONLY_DIGITS}.
    await input.click()
    await page.keyboard.type('۱۲۳٤٥٦')

    await expect(page.getByTestId('otp-value')).toHaveText('123456')
    await expect(page.getByTestId('otp-complete')).toHaveText('123456')
    expect(await input.inputValue()).toBe('123456')

    const expectedDisplay =
      direction === 'rtl'
        ? ['۱', '۲', '۳', '۴', '۵', '۶']
        : ['1', '2', '3', '4', '5', '6']
    for (let i = 0; i < 6; i++) {
      await expect(slots.nth(i)).toHaveText(expectedDisplay[i])
    }

    // Form submit submits Latin digits.
    await page.getByRole('button', { name: 'تأیید' }).click()
    await expect(page.getByTestId('otp-submitted')).toHaveText('123456')

    // 5. ArrowLeft / ArrowRight / Backspace match visual LTR order.
    await input.focus()
    await expect(slots.nth(5)).toHaveAttribute('data-active', 'true')
    // input-otp settles the selection for 50 ms after focus; no person presses a key sooner.
    await page.waitForTimeout(100)
    await page.keyboard.press('ArrowLeft')
    await expect(slots.nth(4)).toHaveAttribute('data-active', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(slots.nth(5)).toHaveAttribute('data-active', 'true')
    await page.keyboard.press('Backspace')
    await expect(page.getByTestId('otp-value')).toHaveText('12345')
    await expect(slots.nth(5)).toHaveAttribute('data-active', 'true')

    // Fill back to 6 digits, then select all and replace by typing Persian digit.
    await page.keyboard.type('۶')
    await expect(page.getByTestId('otp-value')).toHaveText('123456')
    await page.keyboard.press(`${modKey}+a`)
    await page.keyboard.type('۹')
    await expect(page.getByTestId('otp-value')).toHaveText('9')

    // Fill to 6, then select all and paste Persian digits via real clipboard.
    await page.keyboard.type('۸۷۶۵۴')
    await expect(page.getByTestId('otp-value')).toHaveText('987654')
    // Copied by hand from a field: only Chromium lets a test write to the clipboard.
    await page.evaluate(() => {
      const source = document.createElement('textarea')
      source.value = '۶۵۴۳۲۱'
      document.body.append(source)
      source.select()
    })
    await page.keyboard.press(`${modKey}+c`)
    await page.evaluate(() =>
      document.querySelector('body > textarea')?.remove(),
    )
    await input.focus()
    await page.keyboard.press(`${modKey}+a`)
    await page.keyboard.press(`${modKey}+v`)
    await expect(page.getByTestId('otp-value')).toHaveText('654321')
  })

  test(`InputOTP (${direction}): letters and Persian digits work in alphanumeric code`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-inputotp--alphanumeric', 'light', direction)
    const input = page.locator('input[data-input-otp]')
    await input.click()
    await page.keyboard.type('A۱b۲C٣')
    await expect(page.getByTestId('otp-alpha-value')).toHaveText('A1b2C3')
  })

  test(`Avatar (${direction}): two Persian or Latin initials fit in size="sm" and AvatarBadge stays visible`, async ({
    page,
  }) => {
    await openStory(page, 'bonyad-avatar--small-initials', 'light', direction)

    for (const id of [
      'avatar-fa',
      'avatar-fa-badge',
      'avatar-en',
      'avatar-en-badge',
    ]) {
      const avatar = page.getByTestId(id)
      const fallback = avatar.locator('[data-slot="avatar-fallback"]')
      const metrics = await fallback.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        overflow: getComputedStyle(el).overflow,
      }))
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth)
      expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight)
      expect(metrics.overflow).toBe('hidden')

      const rootOverflow = await avatar.evaluate(
        (el) => getComputedStyle(el).overflow,
      )
      expect(rootOverflow).toBe('visible')
    }

    for (const id of ['avatar-fa-badge', 'avatar-en-badge']) {
      const badge = page.getByTestId(id).locator('[data-slot="avatar-badge"]')
      await expect(badge).toBeVisible()
      const badgeBox = await rect(badge)
      expect(badgeBox.width).toBeGreaterThanOrEqual(6)
      expect(badgeBox.height).toBeGreaterThanOrEqual(6)
    }
  })
}
