import { expect, type Page, test } from '@playwright/test'

import { search } from './helpers'

/** What the assistant's tools answer; the demo puts its panel agent on `window` for this. */
type Answer = Record<string, any>

const run = async (page: Page, name: string, args: unknown = {}) => {
  await page.waitForFunction(() => !!window.panelAgent)
  return page.evaluate<Answer, readonly [string, unknown]>(
    ([tool, input]) =>
      window.panelAgent!.tools.find((one) => one.name === tool)!.run(input),
    [name, args],
  )
}
const fill = (page: Page, fields: Record<string, string>) =>
  run(page, 'set_fields', {
    fields: Object.entries(fields).map(([field, value]) => ({ field, value })),
  })
const allSet = (fields: Record<string, string>) =>
  Object.keys(fields).map((name) => `${name}: set`)
const undo = (page: Page) => page.evaluate(() => window.panelAgent!.undo())
const named = (list: Answer[] | undefined, name: string) =>
  list?.find((one) => one.name === name)

/** Every request that isn't a read. */
let writes: string[]
test.beforeEach(async ({ page }) => {
  writes = []
  page.on('request', (request) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()))
      writes.push(`${request.method()} ${new URL(request.url()).pathname}`)
  })
  await page.addInitScript(() =>
    localStorage.setItem('bonyad-demo-agent', 'on'),
  )
})

test('it filters the orders, opens one, and leaves deleting to the person', async ({
  page,
}) => {
  await page.goto('/orders')
  const { lists } = await run(page, 'read_page')
  expect(lists[0].rows).toHaveLength(10)

  const fields = { وضعیت: 'لغوشده\nارسال‌شده', sort: 'مبلغ descending' }
  const { results, page: after } = await fill(page, fields)
  expect(results).toEqual(allSet(fields))
  expect(search(page)).toMatchObject({ sort: '-total' })
  for (const row of after.lists[0].rows)
    expect(['لغوشده', 'ارسال‌شده']).toContain(row[2])
  expect(after.lists[0].total).toBeLessThan(lists[0].total)
  expect(await undo(page)).toEqual([])
  expect(search(page).status).toBeUndefined()

  const [code] = lists[0].rows[1]
  const asked = await run(page, 'press', { button: `حذف ${code}`, row: code })
  expect(asked.page.dialog).toBeTruthy()
  const confirm = asked.page.buttons.find((one: Answer) => one.needsPerson)
  const refused = await run(page, 'press', { button: confirm.ref })
  expect(refused.error).toContain('Needs a person')
  await run(page, 'press', { button: 'انصراف' })

  const opened = await run(page, 'press', {
    button: `مشاهدهٔ ${code}`,
    row: code,
  })
  expect(opened.page.path).toMatch(/^\/orders\/\d+$/)
  expect(writes).toEqual([])
})

test('it fills in a new order, which only the person saves', async ({
  page,
}) => {
  await page.goto('/orders/new')
  const read = await run(page, 'read_page')
  expect(named(read.controls, 'کد سفارش')!.value).toBe('filled, private')
  const fields = {
    مشتری: 'علی رضایی',
    وضعیت: 'پرداخت‌شده',
    'روش پرداخت': 'کارت به کارت',
    'هزینهٔ ارسال': '120000',
    'تاریخ ثبت': '2026-03-12',
    محصول: '',
    تعداد: '3',
  }
  const { choices } = await run(page, 'find', { within: 'محصول' })
  fields.محصول = choices[0]
  const { results, page: after } = await fill(page, fields)
  expect(results).toEqual(allSet(fields))
  expect(after.controls.filter((one: Answer) => one.invalid)).toEqual([])
  await expect(page.getByRole('combobox', { name: 'مشتری' })).toHaveValue(
    'علی رضایی',
  )
  await expect(page.getByText('۲۱ اسفند ۱۴۰۴')).toBeVisible()
  await expect(page.getByLabel('هزینهٔ ارسال')).toHaveValue(/۱۲۰٬۰۰۰/)

  const refused = await run(page, 'press', { button: 'ذخیره' })
  expect(refused.error).toContain('Needs a person')
  expect(writes).toEqual([])
  await page.getByRole('button', { name: 'ذخیره' }).click()
  await expect.poll(() => writes).toEqual(['POST /api/orders'])
})

test('it fills in a customer in a dialog over the list, and takes it back', async ({
  page,
}) => {
  await page.goto('/customers')
  const { page: dialog } = await run(page, 'press', { button: 'مشتری جدید' })
  expect(dialog.dialog.name).toBe('مشتری جدید')
  // All of it, however many buttons the table behind it has.
  expect(dialog.notListed).toBeUndefined()
  expect(named(dialog.buttons, 'ذخیره')!.needsPerson).toBeTruthy()
  const fields = {
    'نام (فارسی)': 'لیلا نمونه',
    'نام (انگلیسی)': 'Leila Sample',
    ایمیل: 'leila@example.com',
    تلفن: '+98 912 000 0000',
    شهر: 'یزد',
    'تاریخ تولد': '1991-05-05',
    سطح: 'ویژه',
  }
  const before = dialog.controls
  const { results, page: after } = await fill(page, fields)
  expect(results).toEqual(allSet(fields))
  expect(JSON.stringify(after)).not.toContain('leila@example.com')
  await expect(page.getByRole('textbox', { name: 'ایمیل' })).toHaveValue(
    'leila@example.com',
  )
  expect(await undo(page)).toEqual([])
  const values = (controls: Answer[]) =>
    controls.map(({ name, value }) => [name, value])
  expect(values((await run(page, 'read_page')).controls)).toEqual(
    values(before),
  )
  expect(writes).toEqual([])
})

test('it changes the settings, tab by tab, and saves none', async ({
  page,
}) => {
  await page.goto('/settings')
  await run(page, 'read_page')
  const general = {
    'نام فارسی فروشگاه': 'فروشگاه نمونه',
    'واحد پول': 'ریال',
    'نرخ مالیات': '12',
    'رنگ برند': '#0850d8',
  }
  expect((await fill(page, general)).results).toEqual(allSet(general))
  await expect(page.getByLabel('نام فارسی فروشگاه')).toHaveValue(
    'فروشگاه نمونه',
  )
  expect(await undo(page)).toEqual([])
  await expect(page.getByLabel('نام فارسی فروشگاه')).toHaveValue(
    'فروشگاه بنیاد',
  )

  const { page: tab } = await run(page, 'press', { button: 'اعلان‌ها' })
  expect(tab.path).toBe('/settings/notifications')
  const alerts = {
    'موجودی کم': 'false',
    'زمان‌بندی خلاصه': 'هفتگی',
    'ساعت‌های سکوت': 'true',
    'از ساعت': '22:30',
  }
  expect((await fill(page, alerts)).results).toEqual(allSet(alerts))
  await expect(
    page.getByRole('switch', { name: /موجودی کم/ }),
  ).not.toBeChecked()
  expect((await run(page, 'press', { button: 'ذخیره' })).error).toContain(
    'Needs a person',
  )
  expect(writes).toEqual([])
})

test('on a phone it sees the same list, and a drawer as a dialog', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/customers')
  const { lists } = await run(page, 'read_page')
  expect(lists[0].rows).toHaveLength(10)
  const { results } = await fill(page, { سطح: 'ویژه' })
  expect(results).toEqual(['سطح: set'])
  const { page: dialog } = await run(page, 'press', { button: 'مشتری جدید' })
  expect(named(dialog.controls, 'نام (فارسی)')).toBeTruthy()
  expect(named(dialog.buttons, 'ذخیره')).toBeTruthy()
  expect(writes).toEqual([])
})
