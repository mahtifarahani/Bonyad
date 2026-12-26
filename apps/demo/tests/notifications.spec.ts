import { expect, test } from '@playwright/test'

import { expectNoAxeViolations } from './helpers'

test('notifications API handler serves items and marks read', async ({
  page,
}) => {
  await page.goto('/logs')
  await expect(
    page.locator('[data-slot="data-table"] tbody tr').first(),
  ).toBeVisible()
  const initial = await page.evaluate(async () => {
    const res = await fetch('/api/notifications')
    return res.json() as Promise<{
      items: Array<{ id: string; read: boolean; group: string }>
      unreadCount: number
    }>
  })
  expect(initial.items.length).toBeGreaterThanOrEqual(5)
  expect(initial.unreadCount).toBeGreaterThan(0)

  const firstUnread = initial.items.find((item) => !item.read)
  expect(firstUnread).toBeDefined()

  await page.evaluate(async (id) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
  }, firstUnread!.id)

  const afterOne = await page.evaluate(async () => {
    const res = await fetch('/api/notifications')
    return res.json() as Promise<{ unreadCount: number }>
  })
  expect(afterOne.unreadCount).toBe(initial.unreadCount - 1)

  await page.evaluate(async () => {
    await fetch('/api/notifications/read-all', { method: 'POST' })
  })
  const afterAll = await page.evaluate(async () => {
    const res = await fetch('/api/notifications')
    return res.json() as Promise<{ unreadCount: number }>
  })
  expect(afterAll.unreadCount).toBe(0)
})

test('notifications bell opens sheet grouped by day', async ({ page }) => {
  await page.goto('/dashboard')
  const bell = page.getByRole('button', { name: /اعلان‌ها/ })
  await bell.click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  // The newest one is some minutes old: just after midnight it is yesterday's.
  await expect(sheet.getByText(/^(امروز|دیروز)$/).first()).toBeVisible()
  await expectNoAxeViolations(page)

  await sheet.getByRole('button', { name: 'همه خوانده شد' }).click()
  await sheet.getByRole('tab', { name: 'خوانده‌نشده' }).click()
  await expect(sheet.getByText('همهٔ اعلان‌ها خوانده شده‌اند')).toBeVisible()
})
