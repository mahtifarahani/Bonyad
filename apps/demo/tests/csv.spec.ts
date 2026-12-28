import { readFile } from 'node:fs/promises'

import { expect, test } from '@playwright/test'

import { buildCsv, escapeCsvCell } from '../src/utils/csv'
import { bodyRows, expectNoAxeViolations } from './helpers'

test.describe('CSV utilities', () => {
  test('neutralises formula-starting strings while keeping negative numbers typed', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1")
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)")
    expect(escapeCsvCell('-cmd|calc')).toBe("'-cmd|calc")
    expect(escapeCsvCell('@SUM(1+1)')).toBe("'@SUM(1+1)")
    expect(escapeCsvCell('\t=1+1')).toBe("'\t=1+1")
    expect(escapeCsvCell('  =1+1')).toBe("'  =1+1")

    // Numbers (including negative numbers) stay plain unquoted numbers.
    expect(escapeCsvCell(-5)).toBe('-5')
    expect(escapeCsvCell(-120.5)).toBe('-120.5')
    expect(escapeCsvCell(0)).toBe('0')
    expect(escapeCsvCell(42)).toBe('42')
  })

  test('preserves Persian text, UTF-8 BOM, quotes and line breaks', () => {
    const csv = buildCsv(
      ['کد', 'مشتری', 'مبلغ', 'یادداشت'],
      [
        ['ORD-1001', 'علی کریمی', -50000, 'خط اول\nخط دوم'],
        ['ORD-1002', '=HYPERLINK("https://evil")', 120000, 'عادی'],
      ],
    )
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv.slice(1)).toBe(
      [
        'کد,مشتری,مبلغ,یادداشت',
        'ORD-1001,علی کریمی,-50000,"خط اول\nخط دوم"',
        'ORD-1002,"\'=HYPERLINK(""https://evil"")",120000,عادی',
      ].join('\r\n'),
    )
  })
})

test.describe('Orders CSV export and keyboard-normalised search', () => {
  test('searches with Arabic ي/ك and finds Persian علی', async ({ page }) => {
    await page.goto('/orders')
    await expect(bodyRows(page).first()).toBeVisible()

    const searchInput = page.getByPlaceholder('کد یا نام مشتری')
    await searchInput.fill('علي')
    await expect(page).toHaveURL(/q=/)
    await expect(bodyRows(page).first()).toContainText('علی')
    await expectNoAxeViolations(page)
  })

  test('exports the current page and all filtered rows as CSV', async ({
    page,
  }) => {
    await page.goto('/orders')
    await expect(bodyRows(page).first()).toBeVisible()

    const exportBtn = page.getByRole('button', { name: 'خروجی CSV' })
    await exportBtn.click()

    const [pageDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('menuitem', { name: 'این صفحه' }).click(),
    ])
    expect(pageDownload.suggestedFilename()).toBe('orders-page.csv')

    await exportBtn.click()
    const [allDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('menuitem', { name: 'همهٔ نتایج فیلترشده' }).click(),
    ])
    expect(allDownload.suggestedFilename()).toBe('orders-all.csv')
    // Excel reads Persian only with the BOM.
    const file = await readFile(await allDownload.path())
    expect([...file.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
  })
})
