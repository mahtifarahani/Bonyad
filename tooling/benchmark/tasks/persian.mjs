import customers from './customers.mjs'
import {
  fillField,
  nextPage,
  openNew,
  openSection,
  save,
  search,
  tryClick,
} from './ui.mjs'

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const BIDI_ZW = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g

const PERSIAN_MONTHS = [
  ['فروردین'],
  ['اردیبهشت', 'اردی‌بهشت'],
  ['خرداد'],
  ['تیر'],
  ['مرداد', 'امرداد'],
  ['شهریور'],
  ['مهر'],
  ['آبان'],
  ['آذر'],
  ['دی'],
  ['بهمن'],
  ['اسفند'],
]

const PERSIAN_MONTH_RE = new RegExp(
  PERSIAN_MONTHS.flat()
    .map((m) => m.replaceAll('\u200C', '\u200C?'))
    .join('|'),
)

const JALALI_YEAR_RE = /(?:۱۴۰[۰-۹]|۱۳۹[۰-۹]|140[0-9]|139[0-9])/

const CUSTOMERS_MENU = /مشتری(?:[\u200C\s]?ها|ان)?/
const NEW_CUSTOMER_BTN =
  /^(?!.*(?:فیلتر|filter)).*(?:مشتری\s*جدید|افزودن|ایجاد|جدید|اضافه|\b(?:new|add|create)\b)/i
const SAVE_BTN =
  /ذخیره|ثبت|ایجاد|افزودن|ارسال|تایید|تأیید|\b(?:save|submit|create)\b/i
const SEARCH_FIELD = /جستجو|جست‌وجو|جست و جو|فیلتر|نام|search|filter/i
const NEXT_PAGE = /صفحه[‌\u200C\s]*بعدی?|بعدی?|next|^›$|^‹$|^←$|^→$/i
const PAGE_TWO = /^(?:صفحه[‌\u200C\s]+|page\s+)?[2۲٢]$/i

const ALLOWED_BRAND_WORDS = new Set([
  'shop',
  'admin',
  'react',
  'refine',
  'bonyad',
  'ravand',
  'acme',
])

const jalaliPartsFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

const toPersianDigits = (value) =>
  String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)])

const toLatinDigits = (value) =>
  String(value)
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))

const stripMarks = (text) =>
  String(text).replace(BIDI_ZW, '').replace(/\s+/g, ' ').trim()

function isoToJalali(iso) {
  const date = new Date(`${iso}T12:00:00Z`)
  const parts = Object.fromEntries(
    jalaliPartsFmt.formatToParts(date).map((p) => [p.type, p.value]),
  )
  return {
    jy: Number(toLatinDigits(parts.year)),
    jm: Number(toLatinDigits(parts.month)),
    jd: Number(toLatinDigits(parts.day)),
  }
}

function jalaliToIso(jy, jm, jd) {
  let ms =
    Date.UTC(jy + 621, 2, 20, 12) + ((jm - 1) * 30 + (jd - 1)) * 86_400_000
  for (let step = 0; step < 25; step++) {
    const iso = new Date(ms).toISOString().slice(0, 10)
    const cur = isoToJalali(iso)
    if (cur.jy === jy && cur.jm === jm && cur.jd === jd) return iso
    const cmp =
      cur.jy !== jy ? jy - cur.jy : cur.jm !== jm ? jm - cur.jm : jd - cur.jd
    const approx = (jy - cur.jy) * 365 + (jm - cur.jm) * 30 + (jd - cur.jd)
    const days =
      approx === 0
        ? Math.sign(cmp)
        : Math.sign(cmp) * Math.max(1, Math.min(Math.abs(approx), 15))
    ms += days * 86_400_000
  }
  throw new Error(`Could not convert Jalali date ${jy}/${jm}/${jd} to ISO.`)
}

function jalaliDateRegex(iso) {
  const { jy, jm, jd } = isoToJalali(iso)
  const y = toPersianDigits(jy)
  const m = jm < 10 ? `(?:۰?${toPersianDigits(jm)})` : toPersianDigits(jm)
  const d = jd < 10 ? `(?:۰?${toPersianDigits(jd)})` : toPersianDigits(jd)
  const monthNames = PERSIAN_MONTHS[jm - 1]
    .map((name) => name.replaceAll('\u200C', ''))
    .join('|')
  const sep = '\\s*[/\\-.]\\s*'
  const patterns = [
    `${y}${sep}${m}${sep}${d}`,
    `${d}${sep}${m}${sep}${y}`,
    `${d}\\s+(?:${monthNames})(?:\\s+ماه)?[\\s،,]*${y}`,
    `(?:${monthNames})\\s+${d}[\\s،,]+${y}`,
    `${y}\\s+(?:${monthNames})\\s+${d}`,
  ]
  return new RegExp(`(?<![۰-۹])(?:${patterns.join('|')})(?![۰-۹])`)
}

function persianMoneyRegex(amount) {
  const groups = String(amount)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    .split(',')
    .map(toPersianDigits)
  return new RegExp(
    `(?<![۰-۹])${groups.join('[٬,،\\u2009\\u202F\\u00A0\\u200A]')}(?![۰-۹])`,
  )
}

function parseJalaliText(raw) {
  const text = toLatinDigits(stripMarks(raw))
  const ymd =
    /\b(1[34]\d{2})\s*[/\-.]\s*(0?[1-9]|1[0-2])\s*[/\-.]\s*(0?[1-9]|[12]\d|3[01])\b/.exec(
      text,
    )
  if (ymd) return { jy: Number(ymd[1]), jm: Number(ymd[2]), jd: Number(ymd[3]) }

  const dmy =
    /\b(0?[1-9]|[12]\d|3[01])\s*[/\-.]\s*(0?[1-9]|1[0-2])\s*[/\-.]\s*(1[34]\d{2})\b/.exec(
      text,
    )
  if (dmy) return { jy: Number(dmy[3]), jm: Number(dmy[2]), jd: Number(dmy[1]) }

  const jm = findMonthIndex(text)
  const yearMatch = /\b(1[34]\d{2})\b/.exec(text)
  if (jm && yearMatch) {
    const rest = text.replace(yearMatch[0], ' ')
    const dayMatch = /\b(0?[1-9]|[12]\d|3[01])\b/.exec(rest)
    if (dayMatch)
      return { jy: Number(yearMatch[1]), jm, jd: Number(dayMatch[1]) }
  }
  return null
}

function findMonthIndex(raw) {
  const cleaned = stripMarks(raw)
  for (let i = 0; i < PERSIAN_MONTHS.length; i++) {
    for (const name of PERSIAN_MONTHS[i]) {
      if (cleaned.includes(name.replaceAll('\u200C', ''))) return i + 1
    }
  }
  return null
}

async function waitForApp(page) {
  await page
    .locator('nav, aside, [role=navigation], [role=menu], a, button, main')
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => {})
}

async function openCustomers(page, api, open, { requireMenu = false } = {}) {
  await open()
  await waitForApp(page)
  const opened = await openSection(page, CUSTOMERS_MENU).then(
    () => true,
    () => false,
  )
  if (!opened) {
    // If the sidebar/drawer starts collapsed, open the menu button first.
    const menuToggle = page
      .locator(
        '.RaAppBar-menuButton, button[aria-label*="منو"], button[aria-label*="باز"], button[aria-label*="menu" i], button[aria-label*="sidebar" i], button[aria-label*="drawer" i]',
      )
      .filter({ visible: true })
    if (await tryClick(menuToggle)) {
      await page.waitForTimeout(250)
    }
    const retried = await openSection(page, CUSTOMERS_MENU).then(
      () => true,
      () => false,
    )
    if (!retried && requireMenu) {
      throw new Error('The section could not be opened from the menu.')
    }
  }
  const req = await api.waitFor(
    (log) =>
      log.findLast(
        (entry) =>
          entry.method === 'GET' &&
          entry.path === '/api/customers' &&
          entry.status === 200 &&
          Array.isArray(entry.response?.data) &&
          entry.response.data.length > 0,
      ),
    'Opening Customers did not load customers from GET /api/customers.',
  )
  const rows = req.response.data
  await page
    .getByText(rows[0].name)
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => {
      throw new Error(
        `Customers loaded from the API, but "${rows[0].name}" did not appear on the page.`,
      )
    })
  return rows
}

async function openCreateForm(page) {
  await openNew(page, NEW_CUSTOMER_BTN)
  const formMarker = page
    .getByRole('textbox', { name: /اعتبار|موجودی|تومان|credit/i })
    .or(page.getByRole('spinbutton', { name: /اعتبار|موجودی|تومان|credit/i }))
    .or(
      page.locator(
        'input[type=email], input[name*=email i], input[name*=credit i]',
      ),
    )
    .and(page.locator(':not([aria-hidden=true])'))
    .filter({ visible: true })
    .first()
  const ready = await formMarker
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(
      () => true,
      () => false,
    )
  if (!ready) {
    // Retry once in case a concurrent route transition swallowed the first click.
    await openNew(page, NEW_CUSTOMER_BTN).catch(() => {})
    await formMarker
      .waitFor({ state: 'visible', timeout: 4000 })
      .catch(() => {})
  }
  const dialog = page
    .locator(
      '[role=dialog], [role=alertdialog], .ant-modal-content, .MuiDialog-paper',
    )
    .filter({ has: formMarker, visible: true })
    .last()
  if (await dialog.isVisible().catch(() => false)) return dialog
  const form = page
    .locator('form')
    .filter({ has: formMarker, visible: true })
    .last()
  if (await form.isVisible().catch(() => false)) return form
  return page
}

async function collectVisibleText(page) {
  return page.evaluate(() => {
    const SKIP = new Set([
      'SCRIPT',
      'STYLE',
      'NOSCRIPT',
      'SVG',
      'TEMPLATE',
      'IFRAME',
      'HEAD',
    ])
    const isVisible = (el) => {
      if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false
      const style = getComputedStyle(el)
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) === 0
      )
        return false
      if (style.display !== 'contents') {
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) return false
        if (
          rect.width <= 1 &&
          rect.height <= 1 &&
          (style.overflow === 'hidden' ||
            style.clip === 'rect(0px, 0px, 0px, 0px)' ||
            style.clipPath.includes('50%'))
        )
          return false
      }
      return true
    }
    const parts = []
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const t = node.textContent?.trim()
        if (t) parts.push(t)
        return
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return
      const el = node
      if (SKIP.has(el.tagName) || !isVisible(el)) return
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.placeholder) parts.push(el.placeholder)
        if (
          el.tagName === 'INPUT' &&
          (el.type === 'submit' || el.type === 'button') &&
          el.value
        )
          parts.push(el.value)
        return
      }
      if (el.tagName === 'SELECT') {
        const opt = el.selectedOptions?.[0]
        if (opt?.textContent?.trim()) parts.push(opt.textContent.trim())
        return
      }
      for (const child of el.childNodes) walk(child)
    }
    walk(document.body)
    return parts.join(' ')
  })
}

function findEnglishWords(text, allowedData) {
  let cleaned = text
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\bRefine\s+Project\b/gi, ' ')
  for (const value of allowedData) {
    if (value && value.length >= 3) cleaned = cleaned.replaceAll(value, ' ')
  }
  const matches = cleaned.match(/[A-Za-z]{3,}/g) ?? []
  const offending = new Set()
  for (const word of matches) {
    if (!ALLOWED_BRAND_WORDS.has(word.toLowerCase())) offending.add(word)
  }
  return [...offending]
}

async function tryThreeSelects(scope) {
  const selects = await scope.locator('select').filter({ visible: true }).all()
  if (selects.length < 3) return null
  let monthSel
  let yearSel
  let daySel
  for (const sel of selects) {
    const opts = await sel.locator('option').allTextContents()
    const monthHits = opts.filter((o) => findMonthIndex(o)).length
    const yearHits = opts.filter((o) => JALALI_YEAR_RE.test(o)).length
    const dayHits = opts.filter((o) => {
      const n = Number(toLatinDigits(stripMarks(o)))
      return Number.isInteger(n) && n >= 1 && n <= 31
    }).length
    if (monthHits >= 6 && !monthSel) monthSel = { sel, opts }
    else if (yearHits >= 3 && !yearSel) yearSel = { sel, opts }
    else if (dayHits >= 28 && !daySel) daySel = { sel, opts }
  }
  if (!monthSel || !yearSel || !daySel) return null

  const yearIdx = yearSel.opts.findIndex((o) => /1405|۱۴۰۵/.test(o))
  const chosenYearIdx =
    yearIdx >= 0
      ? yearIdx
      : yearSel.opts.findIndex((o) => JALALI_YEAR_RE.test(o))
  await yearSel.sel.selectOption({ index: chosenYearIdx })
  const jy = Number(
    toLatinDigits(stripMarks(yearSel.opts[chosenYearIdx])).match(
      /1[34]\d{2}/,
    )[0],
  )

  const monthIdx = monthSel.opts.findIndex((o) => findMonthIndex(o) === 9)
  const chosenMonthIdx =
    monthIdx >= 0 ? monthIdx : monthSel.opts.findIndex((o) => findMonthIndex(o))
  await monthSel.sel.selectOption({ index: chosenMonthIdx })
  const jm = findMonthIndex(monthSel.opts[chosenMonthIdx])

  const dayIdx = daySel.opts.findIndex(
    (o) => Number(toLatinDigits(stripMarks(o))) === 15,
  )
  await daySel.sel.selectOption({ index: dayIdx })
  const jd = 15

  return { jy, jm, jd, iso: jalaliToIso(jy, jm, jd) }
}

async function findDateTrigger(scope) {
  const candidates = [
    scope
      .getByRole('button', { name: /تاریخ|تقویم|choose date|change date/i })
      .filter({ visible: true })
      .first(),
    scope
      .getByLabel(/تاریخ|عضویت|member.?since|date/i)
      .and(scope.locator(':not([aria-hidden=true])'))
      .filter({ visible: true })
      .first(),
    scope
      .getByRole('group', { name: /تاریخ|عضویت|member.?since|date/i })
      .filter({ visible: true })
      .first(),
    scope
      .locator(
        '.ant-picker input, .ant-picker, .rmdp-input, .MuiPickersInputBase-root, input[placeholder*="تاریخ"], input[placeholder*="۱۴۰"], input[placeholder*="140"], input[name*="member"], input[name*="date"]',
      )
      .and(scope.locator(':not([aria-hidden=true])'))
      .filter({ visible: true })
      .first(),
    scope
      .locator('button')
      .filter({
        hasText:
          /تاریخ|انتخاب\s*تاریخ|۱۴۰[۰-۹]|140[0-9]|فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند/,
      })
      .filter({ visible: true })
      .first(),
  ]
  for (const candidate of candidates) {
    if (await candidate.isVisible().catch(() => false)) return candidate
  }
  return null
}

async function findJalaliCalendar(page) {
  const selectors = [
    '.ant-picker-dropdown:not(.ant-picker-dropdown-hidden)',
    '.rmdp-wrapper',
    '.MuiDateCalendar-root',
    '.MuiPickersPopper-root',
    '[data-slot=calendar]',
    '.rdp',
    '.rdp-root',
    '[role=grid]',
  ]
  for (const sel of selectors) {
    const loc = page.locator(sel).filter({ visible: true })
    const count = await loc.count()
    for (let i = count - 1; i >= 0; i--) {
      const el = loc.nth(i)
      // For [role=grid], check its parent container so header month/year is included.
      const container = sel === '[role=grid]' ? el.locator('xpath=..') : el
      const text = await readCalendarText(container)
      if (PERSIAN_MONTH_RE.test(text) || JALALI_YEAR_RE.test(text))
        return { container, text }
    }
  }
  // Fallback: any visible popover/dialog that contains both a Persian month/Jalali year and day 15.
  const popups = page
    .locator(
      '[data-slot=popover-content], [data-radix-popper-content-wrapper], [data-base-ui-portal] > div, [class*=popover i], [class*=calendar i], [class*=datepicker i], [role=dialog]',
    )
    .filter({ visible: true })
  const count = await popups.count()
  for (let i = count - 1; i >= 0; i--) {
    const el = popups.nth(i)
    const text = await readCalendarText(el)
    if (
      (PERSIAN_MONTH_RE.test(text) || JALALI_YEAR_RE.test(text)) &&
      /(?:^|[^\d۰-۹])(?:۱۵|15)(?:$|[^\d۰-۹])/.test(text)
    )
      return { container: el, text }
  }
  return null
}

async function readCalendarText(locator) {
  return locator
    .evaluate((el) => {
      const chunks = [el.innerText || el.textContent || '']
      for (const sel of el.querySelectorAll('select')) {
        const opt = sel.selectedOptions?.[0]
        if (opt?.textContent) chunks.push(opt.textContent)
      }
      return chunks.join(' ')
    })
    .catch(() => '')
}

async function readFieldValue(trigger) {
  return trigger
    .evaluate((el) => {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return el.value
      const input = el.querySelector('input:not([aria-hidden="true"])')
      if (input) return input.value
      const pickerRoot = el.closest(
        '.MuiPickersInputBase-root, .ant-picker, .rmdp-container',
      )
      if (pickerRoot) {
        const innerInput = pickerRoot.querySelector(
          'input:not([aria-hidden="true"])',
        )
        if (innerInput?.value) return innerInput.value
        return pickerRoot.innerText || pickerRoot.textContent || ''
      }
      return el.innerText || el.textContent || ''
    })
    .catch(() => '')
}

async function pickJalaliDate(page, scope) {
  const fromSelects = await tryThreeSelects(scope)
  if (fromSelects) return fromSelects

  const trigger = await findDateTrigger(scope)
  if (!trigger) {
    throw new Error('Could not find a membership date field in the form.')
  }

  await trigger.click({ timeout: 2000 }).catch(() => {})
  let cal = await waitForCalendar(page, 1200)

  // MUI / custom inputs sometimes need clicking the adjacent calendar icon button.
  if (!cal) {
    const fieldGroup = trigger.locator('xpath=ancestor::*[.//button][1]')
    const iconBtn = fieldGroup
      .locator(
        'button[aria-label*="date" i], button[aria-label*="تاریخ"], button[aria-label*="تقویم"], .MuiInputAdornment-root button, button:has(svg)',
      )
      .filter({ visible: true })
    await tryClick(iconBtn)
    cal = await waitForCalendar(page, 2000)
  }

  if (!cal) {
    throw new Error(
      'Opening the date field did not show a Jalali calendar (no Persian month name or Jalali year found).',
    )
  }

  // Let popover open animations (e.g. Ant Design slide-up) settle before clicking a day.
  await page.waitForTimeout(250)

  const headerJm = findMonthIndex(cal.text)
  const yearMatch = /\b(1[34]\d{2})\b/.exec(toLatinDigits(stripMarks(cal.text)))
  const headerJy = yearMatch ? Number(yearMatch[1]) : null

  let clickedDay = null
  for (const dayNum of [15, 10, 3, 2, 1, 14, 16, 20, 5, 4]) {
    const dayRe = new RegExp(
      `^\\s*(?:${toPersianDigits(dayNum)}|${dayNum})\\s*$`,
    )
    const dayCells = cal.container
      .locator(
        'button:not([disabled]):not([aria-disabled=true]), td.ant-picker-cell-in-view:not(.ant-picker-cell-disabled), [role=gridcell]:not([aria-disabled=true]) button:not([disabled]), [role=gridcell]:not([aria-disabled=true]), .rmdp-day:not(.rmdp-deactive):not(.rmdp-disabled) span, .rmdp-day:not(.rmdp-deactive):not(.rmdp-disabled)',
      )
      .filter({ hasText: dayRe, visible: true })
    const count = await dayCells.count()
    for (let i = 0; i < count; i++) {
      const cell = dayCells.nth(i)
      const skip = await cell
        .evaluate((el) => {
          const tokens = `${el.className} ${el.parentElement?.className || ''}`
            .split(/\s+/)
            .filter(Boolean)
          if (
            tokens.some((t) =>
              /^(?:rdp-outside|rdp-disabled|rmdp-deactive|rmdp-disabled|ant-picker-cell-disabled|other-month|outside|disabled)$/i.test(
                t,
              ),
            )
          )
            return true
          if (
            el.hasAttribute('disabled') ||
            el.getAttribute('aria-disabled') === 'true'
          )
            return true
          if (el.parentElement?.getAttribute('aria-disabled') === 'true')
            return true
          return false
        })
        .catch(() => false)
      if (skip) continue
      if (
        await cell.click({ timeout: 1500 }).then(
          () => true,
          () => false,
        )
      ) {
        clickedDay = dayNum
        break
      }
    }
    if (clickedDay !== null) break
  }

  if (clickedDay === null) {
    throw new Error('Found a Jalali calendar, but could not click a day in it.')
  }

  await page.waitForTimeout(250)
  const fieldValue = await readFieldValue(trigger)
  const parsedField = parseJalaliText(fieldValue)

  const jy = parsedField?.jy ?? headerJy
  const jm = parsedField?.jm ?? headerJm
  const jd = parsedField?.jd ?? clickedDay

  if (!jy || !jm || !jd) {
    throw new Error(
      `Picked day ${clickedDay} in the calendar, but could not read the chosen Jalali date (calendar: "${stripMarks(cal.text).slice(0, 80)}", field: "${stripMarks(fieldValue)}").`,
    )
  }

  return { jy, jm, jd, iso: jalaliToIso(jy, jm, jd) }
}

async function waitForCalendar(page, ms) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const found = await findJalaliCalendar(page)
    if (found) return found
    await page.waitForTimeout(100)
  }
  return null
}

async function fillCreditField(scope, value) {
  const words = /اعتبار|موجودی|تومان|credit/i
  let input = scope
    .getByRole('textbox', { name: words })
    .or(scope.getByRole('spinbutton', { name: words }))
    .or(scope.getByLabel(words).and(scope.locator('input')))
    .or(scope.getByPlaceholder(words))
    .and(scope.locator(':not([aria-hidden=true])'))
    .filter({ visible: true })
    .first()
  if (!(await input.isVisible().catch(() => false))) {
    // Fallback for custom Antd/MUI wrappers that don't forward the label's `id`.
    const formItem = scope
      .locator('.ant-form-item, .MuiFormControl-root, [data-slot=field], div')
      .filter({ has: scope.locator('label', { hasText: words }) })
      .filter({ has: scope.locator('input:not([aria-hidden=true])') })
      .last()
    input = formItem
      .locator('input:not([aria-hidden=true])')
      .filter({ visible: true })
      .first()
  }
  await input.fill(value, { timeout: 2000 }).catch(() => {
    throw new Error(`The form has no usable field matching ${words}.`)
  })
  const current = toLatinDigits(
    await input.inputValue().catch(() => ''),
  ).replace(/[^\d]/g, '')
  if (current !== value) {
    await input.click({ timeout: 1000 }).catch(() => {})
    await input.fill('').catch(() => {})
    await input.pressSequentially(value, { delay: 20 }).catch(() => {})
  }
}

export default {
  id: 'persian',
  title: 'Persian customers',
  locale: 'fa',
  prompt:
    'این پنل را کاملاً فارسی و راست‌چین کن و بخش «مشتری‌ها» را با یک گزینه در منو به آن اضافه کن. توضیح API در فایل API.md است. فهرست باید نام، وضعیت، اعتبار (به تومان) و تاریخ عضویت (شمسی) را با عددهای فارسی نشان دهد و جستجو و صفحه‌بندی داشته باشد. در فرم مشتری جدید نام، ایمیل، اعتبار و تاریخ عضویت با تقویم شمسی وارد شود.',
  api: customers.api.replace(
    'Data that is not valid',
    '`credit` is a number of tomans and `member_since` is a Gregorian ISO date. Data that is not valid',
  ),
  checks: [
    {
      id: 'direction',
      label: 'صفحه راست‌چین است و زبان آن فارسی است',
      async run({ page, open }) {
        await open()
        await waitForApp(page)
        const info = await page.evaluate(() => {
          const lang = (
            document.documentElement.getAttribute('lang') || ''
          ).trim()
          const targets = [
            document.querySelector('table, [role="table"], [role="grid"]'),
            document.querySelector('main'),
            document.querySelector('#root > *, #app > *'),
            document.body,
            document.documentElement,
          ].filter(Boolean)
          const dirs = targets.map((el) => ({
            tag: el.tagName.toLowerCase(),
            dir: getComputedStyle(el).direction,
          }))
          return { lang, dirs, effective: dirs[0]?.dir }
        })
        if (!info.lang.toLowerCase().startsWith('fa')) {
          throw new Error(
            `Expected <html lang> to start with "fa", got "${info.lang || '(empty)'}".`,
          )
        }
        if (info.effective !== 'rtl') {
          throw new Error(
            `Expected page direction to be rtl, got "${info.effective}" (${info.dirs.map((d) => `${d.tag}:${d.dir}`).join(', ')}).`,
          )
        }
      },
    },
    {
      id: 'list',
      label: 'گزینهٔ «مشتری‌ها» در منو، فهرست مشتری‌ها را با نام آن‌ها باز می‌کند',
      async run({ page, api, open }) {
        const rows = await openCustomers(page, api, open, { requireMenu: true })
        for (const row of rows.slice(0, 5)) {
          const visible = await page
            .getByText(row.name)
            .first()
            .isVisible()
            .catch(() => false)
          if (!visible) {
            throw new Error(
              `Expected customer "${row.name}" from GET /api/customers to be visible in the list.`,
            )
          }
        }
      },
    },
    {
      id: 'dates',
      label: 'تاریخ عضویت در فهرست شمسی و با عددهای فارسی است',
      async run({ page, api, open }) {
        const rows = await openCustomers(page, api, open)
        const text = stripMarks(await collectVisibleText(page))
        const sample = rows.filter((r) => r.member_since).slice(0, 3)
        if (!sample.length) {
          throw new Error(
            'No customers with member_since were returned by the API.',
          )
        }
        for (const row of sample) {
          const re = jalaliDateRegex(row.member_since)
          if (!re.test(text)) {
            const { jy, jm, jd } = isoToJalali(row.member_since)
            throw new Error(
              `Expected Jalali date with Persian digits for ${row.name} (${row.member_since} → ${toPersianDigits(jy)}/${toPersianDigits(jm)}/${toPersianDigits(jd)}), but did not find it in the list.`,
            )
          }
        }
      },
    },
    {
      id: 'money',
      label: 'اعتبار در فهرست با عددهای فارسی و جداکنندهٔ هزارگان است',
      async run({ page, api, open }) {
        const rows = await openCustomers(page, api, open)
        const text = stripMarks(await collectVisibleText(page))
        if (!text.includes('تومان')) {
          throw new Error(
            'Expected the currency unit "تومان" to appear in the credit column or header.',
          )
        }
        const sample = rows
          .filter((r) => typeof r.credit === 'number' && r.credit >= 1000)
          .slice(0, 3)
        for (const row of sample) {
          const re = persianMoneyRegex(row.credit)
          if (!re.test(text)) {
            throw new Error(
              `Expected credit for ${row.name} (${row.credit}) formatted with Persian digits and thousand separators, but did not find it in the list.`,
            )
          }
        }
      },
    },
    {
      id: 'texts',
      label: 'هیچ متن انگلیسی در فهرست، منو و فرم دیده نمی‌شود',
      async run({ page, api, open }) {
        await openCustomers(page, api, open)
        const allowedData = new Set()
        for (const entry of api.log) {
          const list = Array.isArray(entry.response?.data)
            ? entry.response.data
            : entry.response?.data
              ? [entry.response.data]
              : []
          for (const row of list) {
            if (row?.name) allowedData.add(String(row.name))
            if (row?.email) allowedData.add(String(row.email))
            if (row?.city) allowedData.add(String(row.city))
          }
        }

        const listText = await collectVisibleText(page)
        const listEnglish = findEnglishWords(listText, allowedData)

        let formEnglish = []
        let formError = null
        try {
          await openCreateForm(page)
          const formText = await collectVisibleText(page)
          formEnglish = findEnglishWords(formText, allowedData)
        } catch (err) {
          formError = err
        }

        const all = [...new Set([...listEnglish, ...formEnglish])]
        if (all.length) {
          const sample = all
            .slice(0, 15)
            .map((w) => `"${w}"`)
            .join(', ')
          throw new Error(
            `Found untranslated English text in the panel: ${sample}${all.length > 15 ? ` (and ${all.length - 15} more)` : ''}.`,
          )
        }
        if (formError) throw formError
      },
    },
    {
      id: 'search',
      label: 'جستجوی نام فقط مشتری‌های پیداشده را نشان می‌دهد',
      async run({ page, api, open }) {
        const rows = await openCustomers(page, api, open)
        const target = api.db.customers[12] ?? rows.at(-1)
        const other = rows.find((r) => r.name !== target.name)
        if (!other)
          throw new Error('Not enough customers to verify search filtering.')

        await search(page, target.name, SEARCH_FIELD)

        await page
          .getByText(target.name)
          .first()
          .waitFor({ state: 'visible', timeout: 5000 })
          .catch(() => {
            throw new Error(
              `Searched for "${target.name}", but that customer did not appear in the list.`,
            )
          })

        await page
          .getByText(other.name)
          .first()
          .waitFor({ state: 'hidden', timeout: 4000 })
          .catch(() => {
            throw new Error(
              `Searched for "${target.name}", but unrelated customer "${other.name}" is still visible.`,
            )
          })
      },
    },
    {
      id: 'pages',
      label: 'رفتن به صفحهٔ بعد مشتری‌های دیگری نشان می‌دهد',
      async run({ page, api, open }) {
        const firstPageRows = await openCustomers(page, api, open)
        const firstPageNames = new Set(firstPageRows.map((r) => r.name))
        if (firstPageNames.size >= api.db.customers.length) {
          throw new Error(
            'All customers were loaded on the first page; pagination is not active.',
          )
        }
        const beforeCount = api.log.length
        await nextPage(page, NEXT_PAGE, PAGE_TWO)

        const nextReq = await api
          .waitFor(
            (log) =>
              log
                .slice(beforeCount)
                .find(
                  (entry) =>
                    entry.method === 'GET' &&
                    entry.path === '/api/customers' &&
                    entry.status === 200 &&
                    Array.isArray(entry.response?.data) &&
                    entry.response.data.some(
                      (r) => !firstPageNames.has(r.name),
                    ),
                ),
            'No second-page request.',
            3000,
          )
          .catch(() => null)

        const expectedNew = nextReq
          ? nextReq.response.data.find((r) => !firstPageNames.has(r.name))
          : api.db.customers.find((r) => !firstPageNames.has(r.name))

        await page
          .getByText(firstPageRows[0].name)
          .first()
          .waitFor({ state: 'hidden', timeout: 4000 })
          .catch(() => {
            throw new Error(
              `Clicked next page, but first-page customer "${firstPageRows[0].name}" is still visible.`,
            )
          })

        if (expectedNew) {
          await page
            .getByText(expectedNew.name)
            .first()
            .waitFor({ state: 'visible', timeout: 4000 })
            .catch(() => {
              throw new Error(
                `Clicked next page, but next-page customer "${expectedNew.name}" did not appear.`,
              )
            })
        }
      },
    },
    {
      id: 'calendar',
      label: 'تاریخ عضویت در فرم با یک تقویم شمسی انتخاب می‌شود',
      async run({ page, api, open }) {
        await openCustomers(page, api, open)
        const scope = await openCreateForm(page)
        await pickJalaliDate(page, scope)
      },
    },
    {
      id: 'create',
      label: 'مشتری جدید با اعتبار و تاریخ انتخاب‌شده درست ذخیره می‌شود',
      async run({ page, api, open }) {
        await openCustomers(page, api, open)
        const scope = await openCreateForm(page)

        const name = 'سهراب سپهری'
        const email = 'sohrab.sepehri@example.com'
        await fillField(scope, /نام|name/i, name)
        await fillField(scope, /ایمیل|پست|email/i, email)
        await fillCreditField(scope, '2500000')
        const picked = await pickJalaliDate(page, scope)

        const beforeCount = api.log.length
        await save(page, SAVE_BTN)

        const post = await api.waitFor(
          (log) =>
            log
              .slice(beforeCount)
              .find(
                (entry) =>
                  entry.method === 'POST' && entry.path === '/api/customers',
              ),
          'Saving the new-customer form did not send POST /api/customers.',
        )

        if (post.status !== 201) {
          const details = post.response?.details
            ?.map((d) => `${d.field}: ${d.message}`)
            .join('; ')
          throw new Error(
            `POST /api/customers returned status ${post.status}${details ? ` (${details})` : ''}.`,
          )
        }
        if (post.body?.credit !== 2_500_000) {
          throw new Error(
            `Expected POST credit to be number 2500000, got ${JSON.stringify(post.body?.credit)} (${typeof post.body?.credit}).`,
          )
        }
        if (post.body?.member_since !== picked.iso) {
          throw new Error(
            `Expected POST member_since to be "${picked.iso}" (for Jalali ${picked.jy}/${picked.jm}/${picked.jd}), got ${JSON.stringify(post.body?.member_since)}.`,
          )
        }
      },
    },
  ],
}
