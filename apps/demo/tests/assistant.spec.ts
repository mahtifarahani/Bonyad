import { expect, type Page, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

const ask = async (page: Page, question: string) => {
  await page
    .getByRole('group', { name: 'سؤال‌های نمونه' })
    .getByRole('button', { name: question })
    .click()
  const chat = page.getByRole('list', { name: 'گفت‌وگو' })
  await expect(chat).toHaveAttribute('aria-busy', 'false')
  return chat.locator(':scope > li').last()
}

test('a tool call becomes figures, a chart and a sentence', async ({
  page,
}) => {
  await page.goto('/assistant')
  const answer = await ask(page, 'فروش سی روز گذشته چطور بود؟')
  const view = answer.getByRole('region', { name: 'فروش سی روز گذشته' })
  await expect(view.getByText(/^[۰-۹٬]+ تومان$/)).toBeVisible()
  await expect(view.getByRole('img', { name: 'فروش' })).toBeVisible()
  await expect(answer.getByText(/^فروش و تعداد سفارش را/)).toBeVisible()

  await answer.getByRole('button', { name: 'پشت صحنه' }).click()
  await expect(answer.getByText('"source": "sales"').first()).toBeVisible()
  await expectNoAxeViolations(page)

  await view.getByRole('button', { name: 'دیدن همه' }).first().click()
  await expect(page).toHaveURL(/\/orders\?createdAt=/)
})

test('an order, a list, steps and a button', async ({ page }) => {
  await page.goto('/assistant')
  const order = await ask(page, 'سفارش ORD-1003 کجاست؟')
  await expect(order.getByRole('list', { name: 'مسیر سفارش' })).toBeVisible()
  await expect(
    order.getByRole('link', { name: 'باز کردن سفارش' }),
  ).toHaveAttribute('href', /\/orders\/4$/)

  const waiting = await ask(page, 'کدام سفارش‌ها منتظر پرداخت‌اند؟')
  await expect(waiting.getByRole('row')).toHaveCount(6)

  const steps = await ask(page, 'مرجوعی را چطور ثبت و بررسی کنم؟')
  await expect(steps.getByRole('note')).toBeVisible()
  await expectNoAxeViolations(page)
  await steps.getByRole('button', { name: 'باز کردن مرجوعی‌ها' }).click()
  await expect(page).toHaveURL(/\/returns/)
})

test('it shows only what this person may see', async ({ page }) => {
  await page.goto('/assistant')
  const denied = await ask(page, 'کدام دسته بیشتر می‌فروشد؟')
  await expect(denied.getByText('به این بخش دسترسی ندارید')).toBeVisible()
  await expect(denied.getByText(/^شما به گزارش‌ها دسترسی ندارید/)).toBeVisible()
})
