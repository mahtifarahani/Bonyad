import { expect, test } from '@playwright/test'

import { expectNoAxeViolations, search } from './helpers'

test('returns work queue: three panes, hotkeys, approve and reject flow', async ({
  page,
}) => {
  await page.goto('/returns')
  await expect(page.getByRole('heading', { name: 'مرجوعی‌ها' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'RET-401' })).toBeVisible()
  await expectNoAxeViolations(page)

  // J / K hotkeys navigate through the queue and update the URL
  await page.keyboard.press('j')
  await expect.poll(() => search(page).id).toBe('ret-2')
  await expect(page.getByRole('heading', { name: 'RET-402' })).toBeVisible()

  await page.keyboard.press('k')
  await expect.poll(() => search(page).id).toBe('ret-1')
  await expect(page.getByRole('heading', { name: 'RET-401' })).toBeVisible()

  // Context pane links to customer and order
  await expect(
    page.getByRole('link', { name: 'پروفایل مشتری' }),
  ).toHaveAttribute('href', /\/customers\/\d+/)
  await expect(
    page.getByRole('link', { name: 'مشاهدهٔ سفارش' }),
  ).toHaveAttribute('href', /\/orders\/\d+/)

  // Approve via A hotkey with partial refund and move to the next item
  await page.keyboard.press('a')
  const approveDialog = page.getByRole('dialog')
  await expect(approveDialog).toBeVisible()
  await approveDialog.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    ),
  )
  await expectNoAxeViolations(page)
  await approveDialog
    .getByRole('button', { name: /تأیید و ثبت بازگشت وجه/ })
    .click()
  // Out of the page: a dialog that is still fading keeps the page's hotkeys off.
  await expect(page.locator('[role="dialog"]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'RET-402' })).toBeVisible()

  // Reject via R hotkey with a reason and move to the next item
  await page.keyboard.press('r')
  const rejectDialog = page.getByRole('dialog')
  await expect(rejectDialog).toBeVisible()
  await rejectDialog
    .getByLabel('دلیل رد درخواست')
    .fill('مهلت هفت روزهٔ بازگشت کالا گذشته است.')
  await rejectDialog.getByRole('button', { name: 'ثبت رد درخواست' }).click()
  await expect(rejectDialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'RET-403' })).toBeVisible()

  // Done tab shows resolved requests
  await page.getByRole('tab', { name: /انجام‌شده/ }).click()
  await expect.poll(() => search(page).tab).toBe('done')
  await expect(page.getByText('RET-401')).toBeVisible()
  await expectNoAxeViolations(page)
})

test('the internal note suggests teammates after @, and Escape closes only the list', async ({
  page,
}) => {
  await page.goto('/returns?id=ret-1')
  await page.getByRole('button', { name: /^تأیید و بازگشت وجه/ }).click()
  const dialog = page.getByRole('dialog')
  const note = dialog.getByRole('textbox', { name: /یادداشت داخلی/ })
  const people = page.getByRole('option')

  await note.pressSequentially('لطفاً @')
  await expect(people.first()).toBeVisible()
  await expectNoAxeViolations(page)
  await page.keyboard.press('Escape')
  await expect(people).toHaveCount(0)
  await expect(dialog).toBeVisible()

  await note.fill('')
  await note.pressSequentially('لطفاً @نیما')
  await expect(people).toHaveText(['نیما کاظمی'])
  await page.keyboard.press('Enter')
  await expect(note).toHaveValue('لطفاً @نیما کاظمی ')
  await dialog.getByRole('button', { name: /تأیید و ثبت بازگشت وجه/ }).click()
  await expect(dialog).toBeHidden()
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('returns queue opens separate detail and context screens with back buttons', async ({
    page,
  }) => {
    await page.goto('/returns')
    await expect(page.getByRole('button', { name: /RET-401/ })).toBeVisible()
    await expectNoAxeViolations(page)

    // Tap item -> detail screen
    await page.getByRole('button', { name: /RET-401/ }).click()
    await expect.poll(() => search(page).id).toBe('ret-1')
    await expect(
      page.getByRole('button', { name: 'بازگشت به صف' }),
    ).toBeVisible()

    // Open customer/order context screen
    await page.getByRole('button', { name: 'اطلاعات مشتری و سفارش' }).click()
    await expect(
      page.getByRole('button', { name: 'بازگشت به درخواست' }),
    ).toBeVisible()
    await expectNoAxeViolations(page)

    // Back to request, then back to queue
    await page.getByRole('button', { name: 'بازگشت به درخواست' }).click()
    await page.getByRole('button', { name: 'بازگشت به صف' }).click()
    await expect.poll(() => search(page).id).toBeUndefined()
  })
})

test('a return is registered in steps, each checked before the next', async ({
  page,
}) => {
  await page.goto('/returns')
  // The queue's own «new» button answers C too.
  await page.getByRole('heading', { name: 'RET-401' }).waitFor()
  await page.keyboard.press('c')
  await expect(page).toHaveURL(/\/returns\/new/)
  const next = page.getByRole('button', { name: 'مرحلهٔ بعد' })
  const order = page.getByLabel('سفارش ارسال‌شده')

  // An empty step stays, shows its own error and focuses the field.
  await next.click()
  await expect(page.getByText('سفارش را انتخاب کنید.')).toBeVisible()
  await expect(order).toBeFocused()
  await expectNoAxeViolations(page)

  const fill = async () => {
    await order.click()
    await page.getByRole('option').first().click()
    await next.click()
    // The next step starts without errors.
    await expect(page.getByLabel('تعداد')).toBeVisible()
    await expect(page.getByText('کالا را انتخاب کنید.')).toHaveCount(0)
    await page.getByLabel('کالای مرجوعی').click()
    await page.getByRole('option').first().click()
    await next.click()
    await page.getByLabel('علت').click()
    await page.getByRole('option', { name: 'انصراف از خرید' }).click()
    await page.getByLabel('توضیح مشتری').fill('رنگ دیگری می‌خواست.')
  }
  await fill()
  await expectNoAxeViolations(page)

  // Back keeps what was filled in.
  await page.getByRole('button', { name: 'مرحلهٔ قبل' }).click()
  await expect(page.getByLabel('تعداد')).toHaveValue('۱')
  await next.click()
  await expect(page.getByLabel('توضیح مشتری')).toHaveValue('رنگ دیگری می‌خواست.')
  await page.getByRole('button', { name: 'ثبت مرجوعی' }).click()
  await expect(page).toHaveURL(/\/returns\?id=ret-10/)
  await expect(page.getByRole('heading', { name: 'RET-410' })).toBeVisible()

  // The same item again: the server refuses it, and the form opens the step it belongs to.
  await page.getByRole('link', { name: /ثبت مرجوعی/ }).click()
  await fill()
  await page.getByRole('button', { name: 'ثبت مرجوعی' }).click()
  await expect(
    page.getByText('برای این کالا یک مرجوعی در صف است.'),
  ).toBeVisible()
  await expect(page.getByLabel('کالای مرجوعی')).toBeVisible()
})
