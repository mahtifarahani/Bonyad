import { expect, test } from 'vitest'

import { lintCopy } from '../../server/lint/lint-copy.ts'

const path = 'files/Page.tsx'
const lint = (source: string, original?: string, file = path) =>
  lintCopy(
    [{ path: file, source }],
    original === undefined ? {} : { [file]: original },
  )

test.each([
  'داده ساختگی',
  'نمونهٔ تاریخی',
  'نمونه تاریخی',
  'نمونه ه تاریخی',
  'نمونه‌های تاریخی',
  'داده‌های نمونه',
  'پوشش داده',
  'واحد شمارش',
  'به وقت تهران',
])('rejects PM-visible noise: %s', (text) => {
  expect(lint(`const page = <Typography>${text}</Typography>`)).toEqual([
    expect.stringContaining('say it in the summary instead'),
  ])
  expect(lint(`const fields = [{ label: '${text}' }]`)).toHaveLength(1)
})

test.each([
  'پوشش ناقص',
  'داده تاریخی',
  'دادهٔ تاریخی',
  'پوشش‌ناقص',
  'داده‌تاریخی',
  'دادهٔ‌تاریخی',
])('flags the noise chip %s', (text) => {
  const source = `const page = <Chip label='${text}'/>`
  expect(lint(source)).toEqual([
    expect.stringContaining('say it in the summary instead'),
  ])
  expect(lint(source, source)).toEqual([])
})

test('checks newly authored Alerts and additions to copies', () => {
  expect(lint('<Alert severity="info">اتصال برقرار است</Alert>')).toEqual([
    expect.stringContaining('Alert banners'),
  ])
  expect(lint('<Alert/>', '<Alert/>')).toEqual([])
  expect(lint('<><Alert/><Alert/></>', '<Alert/>')).toHaveLength(1)
  expect(lint('// به وقت تهران\nconst page = <p>سفارش‌ها</p>')).toEqual([])
  expect(
    lint('const page = <p>داده ساختگی</p>', 'const page = <p>داده ساختگی</p>'),
  ).toEqual([])
})

test.each([
  'Metabase',
  'متابیس',
  'pipeline',
  'پایپ‌لاین',
  'پایپ لاین',
  'پایپلاین',
  'Jira',
  'issue_triage_beacon',
  'voucher-review-v2',
  'beacon-triage',
  'PENDING_REVIEW',
])('rejects internal UI names/codes: %s', (text) => {
  expect(lint(`const page = <Chip label='${text}'/>`)).toEqual([
    expect.stringContaining('internal table/service identifier'),
  ])
  expect(lint(`const cols = [{header: '${text}'}]`)).toHaveLength(1)
})

test('allows product names in all UI text, but not embedded codes', () => {
  for (const text of ['Beacon', 'beacon', 'بیکن', 'Harbor', 'harbor', 'هاربر'])
    expect(
      lint(`const page = <><p>${text}</p><Chip label='${text}'/></>`),
    ).toEqual([])
  expect(lint('const page = <p>issue_triage_beacon</p>')).toHaveLength(1)
  expect(
    lint(
      'const issue_triage_beacon = "issue_triage_beacon"; const page = <p data-id="voucher-review-v2">عملیات</p>',
    ),
  ).toEqual([])
})

test('allows a product name outside the module title too', () => {
  expect(lint('const page = <TabLayout title="پایش ووچر هاربر"/>')).toEqual([])
  expect(lint('const page = <TabLayout title={"پایش ووچر هاربر"}/>')).toEqual(
    [],
  )
  expect(
    lint(
      'const routes = {title: "پایش ووچر هاربر", children: []}',
      undefined,
      'files/routes.tsx',
    ),
  ).toEqual([])
  expect(lint('const page = <SectionBox title="پایش ووچر هاربر"/>')).toEqual([])
  expect(
    lint(
      'const page = <TabLayout title="پایش ووچر هاربر"><p>هاربر</p></TabLayout>',
    ),
  ).toEqual([])
  expect(
    lint(
      'const routes = {children: [{title: "هاربر"}]}',
      undefined,
      'files/routes.tsx',
    ),
  ).toEqual([])
  expect(lint('const page = <p>harbor_triage</p>')).toHaveLength(1)
  expect(lint('const page = <TabLayout title="Metabase هاربر"/>')).toHaveLength(
    1,
  )
})

test.each([
  "value.toLocaleString('fa-IR')",
  'value.toLocaleString("fa-IR", {maximumFractionDigits: 0})',
  'value.toLocaleString(`fa-IR`)',
  'value.toLocaleString(["fa-IR"], {useGrouping: true})',
  'value.toLocaleString({locales: "fa-IR"})',
])('rejects Persian locale formatting: %s', (expression) => {
  expect(lint(`const text = ${expression}`)).toEqual([
    expect.stringContaining(
      'use formatNumber, formatMoney or formatDate from useRavandStrings() or useLocale()',
    ),
  ])
})

test('permits unrelated locale formatting and inherited formatters', () => {
  expect(lint('const text = value.toLocaleString("en-US")')).toEqual([])
  const original = 'const text = value.toLocaleString("fa-IR")'
  expect(lint(`\n${original}\nconst untouched = true`, original)).toEqual([])
  expect(
    lint(
      `${original}; const another = value.toLocaleString("fa-IR")`,
      original,
    ),
  ).toHaveLength(1)
})
