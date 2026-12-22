# Persian & Bilingual Support

`@bonyad/ui` is built from the ground up for bilingual RTL and LTR applications, with first-class Persian support. Its core principle is strict separation between **display** and **data**: users see Jalali dates, Persian digits, and localized labels on screen, while your React state, validation schemas, and API payloads receive clean machine-friendly values (`number`, ISO `"yyyy-MM-dd"` strings, `Date`, and `File[]`).

## Direction & built-in UI strings

### `DirectionProvider`

Always wrap your application in [`DirectionProvider`](/docs/ui/direction) from `@bonyad/ui/direction` and keep its `direction` prop synchronized with `<html dir>`:

```tsx
import { DirectionProvider, useDirection } from '@bonyad/ui/direction'

export function AppShell({
  dir,
  children,
}: {
  dir: 'rtl' | 'ltr'
  children: React.ReactNode
}) {
  return <DirectionProvider direction={dir}>{children}</DirectionProvider>
}
```

`DirectionProvider` does more than set Base UI's text direction:

- **Built-in component strings:** automatically switches internal UI and screen-reader strings (like `Close`, `Loading`, `Next`, `Previous`, `Sidebar`, and `Toggle Sidebar`) to Persian when `direction="rtl"` and English when `direction="ltr"`.
- **[`Calendar`](/docs/ui/calendar):** maps keyboard arrow keys to the active reading direction (`ArrowLeft` advances to the next day in RTL).
- **[`Carousel`](/docs/ui/carousel):** configures Embla's scroll direction, keyboard arrows, and horizontal chevron orientation.
- **[`Toaster`](/docs/ui/sonner):** forwards `dir` to Sonner toasts automatically.
- **[`Sidebar`](/docs/ui/sidebar) & [`Sheet`](/docs/ui/sheet):** places `Sidebar` on the inline start (right in RTL, left in LTR) and `Sheet` on the inline end (left in RTL, right in LTR) by default.

> **Important:** `DirectionProvider`'s `direction` prop defaults to `"ltr"`. For RTL apps, always pass `direction="rtl"` explicitly.

### Customizing UI strings (`UiStringsProvider`)

The `@bonyad/ui/lib/ui-strings` module exports the strings rendered inside the components: shadcn's (`Close`, `Command Palette`, `Displays the mobile sidebar.`, `Go to next page`, `Go to previous page`, `Loading`, `More`, `More pages`, `Next`, `Next slide`, `Previous`, `Previous slide`, `Search for a command to run...`, `Sidebar`, and `Toggle Sidebar`) and those of Bonyad's additions (`Choose file`, `Clear`, `Drop a file here`, `Or choose one with the button below`, `Pick a date`, `Pick a date range`, `Remove`, `Show options`, `Show password`, and `Toman`).

- Inside `<DirectionProvider direction="rtl">` (or without any provider): defaults to `faUiStrings`.
- Inside `<DirectionProvider direction="ltr">`: defaults to `enUiStrings`.
- Inside `UiStringsProvider`: your explicit dictionary takes precedence over nested `DirectionProvider` instances—useful for custom wording or another RTL language such as Arabic.

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import {
  enUiStrings,
  faUiStrings,
  UiStringsProvider,
  useUiStrings,
} from '@bonyad/ui/lib/ui-strings'

export function CustomStringsExample({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <UiStringsProvider value={{ ...enUiStrings, Close: 'Dismiss' }}>
      <DirectionProvider direction="ltr">{children}</DirectionProvider>
    </UiStringsProvider>
  )
}

export function CloseHint() {
  const strings = useUiStrings()
  return <span className="sr-only">{strings.Close}</span>
}
```

### Runtime language switching

When building a bilingual app with a language switcher, update `document.documentElement.lang`, `document.documentElement.dir`, and `DirectionProvider` together:

```tsx
useEffect(() => {
  document.documentElement.lang = locale // 'fa' | 'en'
  document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr'
}, [locale])
```

Setting `lang` updates the active font stack (`--ui-font-fa` vs `--ui-font-en`) and informs assistive technologies which pronunciation voice to use, while `dir` and `DirectionProvider` flip layout and portal positioning. For inherently left-to-right values (emails, phone numbers, API keys, SKUs) inside a Persian screen, set `dir="ltr"` directly on the input or text element.

## Persian components

`@bonyad/ui` ships seven Persian-ready additions written in shadcn's exact style and exported flat alongside the standard components.

| Component                                       | Import                         | Value contract                                      |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------- |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (standard DayPicker `selected` / `onSelect`) |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                        |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`           |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                    |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                    |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (standard `value` / `onChange`)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                            |

All seven components follow a consistent contract:

- **Controlled or uncontrolled:** `value` / `defaultValue` / `onValueChange` (except `PasswordInput`, which uses standard `<input>` `value` / `defaultValue` / `onChange`).
- **Props forward to the focusable element:** `id` (for `FieldLabel htmlFor`), `name`, `aria-invalid`, `onBlur`, and `disabled` work just like native inputs inside [`Field`](/docs/ui/field).
- **Schema-first validation:** components do not enforce business rules like min/max ranges, file size limits, or required errors—keep those in your form schema (for example, Zod).

### `JalaliCalendar`

Wraps [`Calendar`](/docs/ui/calendar) with `@daypicker/persian`: Persian month and weekday names, Persian numerals (`numerals="arabext"`), Saturday-first weeks, and `dir="rtl"` by default. Every `react-day-picker` prop works, and dates in and out are standard JavaScript `Date` instances.

```tsx
import { useState } from 'react'
import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'

export function DeliveryCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 1))

  return (
    <JalaliCalendar
      mode="single"
      selected={date}
      onSelect={setDate}
      disabled={{ before: new Date() }}
    />
  )
}
```

### `DatePicker`

Combines [`Popover`](/docs/ui/popover), [`Button`](/docs/ui/button), and a calendar that follows `DirectionProvider`: `JalaliCalendar` with Persian digits (`۱۰ آذر ۱۴۰۵`) in RTL, the Gregorian [`Calendar`](/docs/ui/calendar) with Latin digits (`Dec 1, 2026`) in LTR. Either way `value` and `onValueChange` use timezone-safe ISO date strings (`"2026-12-01"`) or `null`.

- `placeholder` defaults to `'انتخاب تاریخ'`, `'Pick a date'` in LTR (and also serves as the popover's `aria-label`).
- `calendarProps` forwards any calendar prop (such as `disabled={{ after: new Date() }}` or `captionLayout="dropdown"`).
- Opening the popover places focus directly on the selected day (or today) and closes automatically on selection.

```tsx
import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'

export function DeliveryDateField({ invalid }: { invalid?: boolean }) {
  const [date, setDate] = useState<string | null>('2026-12-01')

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
      <DatePicker
        id="delivery-date"
        value={date}
        onValueChange={setDate}
        aria-invalid={invalid || undefined}
        calendarProps={{ disabled: { before: new Date(2026, 0, 1) } }}
      />
      {invalid && <FieldError>تاریخ تحویل را انتخاب کنید.</FieldError>}
    </Field>
  )
}
```

### `DateRangePicker`

The range counterpart to `DatePicker`. Shows two months side by side (`numberOfMonths = 2`) and reports `{ from: string; to?: string } | null` in ISO `"yyyy-MM-dd"` format.

- `placeholder` defaults to `'انتخاب بازهٔ تاریخ'`, `'Pick a date range'` in LTR.
- `rangeSeparator` defaults to `' تا '`, `' – '` in LTR.
- `numberOfMonths` and `calendarProps` let you customize layout and disabled dates.

```tsx
import { useState } from 'react'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'

export function ReportRangeFilter() {
  const [range, setRange] = useState<DateRangeValue | null>({
    from: '2026-11-22',
    to: '2026-12-01',
  })

  return (
    <DateRangePicker
      aria-label="بازهٔ گزارش"
      value={range}
      onValueChange={setRange}
    />
  )
}
```

### `NumberInput` and `useNumberInput`

Built on [raqam](https://github.com/47vigen/raqam)'s `useNumberField` and rendered with shadcn's `Input`. It accepts Persian (`۰–۹`), Arabic (`٠–٩`), and Latin (`0–9`) digits as well as the Persian decimal separator (`٫`), ignores non-numeric keystrokes, and reports a JavaScript `number` (or `null` when empty). The input is a `spinbutton`, so screen readers announce its value and range.

- `grouping`: inserts thousands separators while typing (`1,250,000`) and keeps the caret after the digit you typed when editing in the middle of the number.
- `decimal`: allows a fractional part and switches `inputMode` from `'numeric'` to `'decimal'`.
- `min`, `max`, `step`: ArrowUp / ArrowDown add `step` (Shift: ×10) and stop at the bounds; a typed value outside them is clamped on blur. Negative numbers are allowed only when `min` is below zero.
- `locale`: the digits and separators shown. `'en-US'` (default) shows `1,250,000`; `'fa-IR'` shows `۱٬۲۵۰٬۰۰۰`. The value is a `number` either way.
- `useNumberInput` is exported so you can reuse the exact same behavior inside custom `<input>` wrappers (just as `MoneyInput` does): pass it the options and the input's props, and spread the result on the input.

```tsx
import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export function WeightField() {
  const [weight, setWeight] = useState<number | null>(2.5)

  return (
    <Field>
      <FieldLabel htmlFor="weight">وزن بسته (کیلوگرم)</FieldLabel>
      <NumberInput
        id="weight"
        decimal
        min={0}
        max={30}
        step={0.5}
        value={weight}
        onValueChange={setWeight}
      />
    </Field>
  )
}
```

### `MoneyInput`

Wraps `useNumberInput` inside [`InputGroup`](/docs/ui/input-group) with `grouping` always enabled and a currency unit addon at the inline end.

- `unit` defaults to `'تومان'`, `'Toman'` in LTR (pass `'ریال'`, `'USD'`, or any `React.ReactNode`).
- Accepts `decimal` when fractional currency units are needed, plus the same `min`, `max`, `step` and `locale` as `NumberInput`.

```tsx
import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export function PriceField() {
  const [price, setPrice] = useState<number | null>(1_250_000)

  return (
    <Field>
      <FieldLabel htmlFor="price">مبلغ کل</FieldLabel>
      <MoneyInput
        id="price"
        unit="تومان"
        value={price}
        onValueChange={setPrice}
      />
    </Field>
  )
}
```

### `PasswordInput`

An [`InputGroup`](/docs/ui/input-group) containing a `dir="ltr"` password `<input>` and an inline-end show/hide toggle button with `aria-pressed`.

- `toggleLabel` sets the accessible label of the toggle button (defaults to `'نمایش رمز عبور'`; pass `'Show password'` in English).
- Uses standard `<input>` props (`value`, `defaultValue`, `onChange`, `autoComplete`).

```tsx
import { Field, FieldLabel } from '@bonyad/ui/field'
import { PasswordInput } from '@bonyad/ui/password-input'

export function LoginPasswordField() {
  return (
    <Field>
      <FieldLabel htmlFor="password">رمز عبور</FieldLabel>
      <PasswordInput
        id="password"
        name="password"
        autoComplete="current-password"
      />
    </Field>
  )
}
```

### `FileDropzone`

A drag-and-drop upload area and chosen-file list built from [`Empty`](/docs/ui/empty) and [`Item`](/docs/ui/item). The native file input stays hidden (`tabIndex={-1}`, `aria-hidden`) while the `id` prop attaches to the keyboard-reachable trigger button so `<FieldLabel htmlFor="...">` and keyboard users work seamlessly.

- `value` / `defaultValue` / `onValueChange`: `File[]`
- `accept`, `multiple` (defaults to `false`, replacing the previous file), `disabled`
- Copy props (these defaults are for RTL; in LTR they are English):
  - `title` (default `'فایل را اینجا رها کنید'`)
  - `description` (default `'یا با دکمهٔ زیر انتخاب کنید'`)
  - `buttonLabel` (default `'انتخاب فایل'`)
  - `removeLabel` (default `(file) => \`حذف ${file.name}\``)
  - `formatSize` (default formats KB / MB in Persian digits, e.g. `'۲ کیلوبایت'`)

```tsx
import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'

export function InvoiceUpload() {
  const [files, setFiles] = useState<File[]>([])

  return (
    <Field>
      <FieldLabel htmlFor="invoice">فایل فاکتور</FieldLabel>
      <FileDropzone
        id="invoice"
        accept="image/*,.pdf"
        multiple
        value={files}
        onValueChange={setFiles}
      />
    </Field>
  )
}
```

In LTR the same texts and sizes are English (`Drop a file here`, `2 KB`).

## Persian formatting & parsing helpers

Import formatting and date conversion utilities directly from `@bonyad/ui/lib/persian`. Display functions use the browser's standard `Intl` APIs with the `fa-IR` locale, while parsing uses `date-fns-jalali`.

| Function          | Signature                                                                           | Example output                                          |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toLatinDigits`   | `(value: string) => string`                                                         | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`              |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |
| `isISODate`       | `(value: string) => boolean`                                                        | `isISODate('2026-12-01')` → `true`                      |
| `toISODate`       | `(date: Date) => string`                                                            | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`     |
| `parseISODate`    | `(value: string) => Date`                                                           | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`  |

### Practical examples

```ts
import {
  formatDate,
  formatMoney,
  formatNumber,
  formatRelative,
  isISODate,
  parseISODate,
  parseJalaliDate,
  toISODate,
  toLatinDigits,
  toPersianDigits,
} from '@bonyad/ui/lib/persian'

// Normalize user input before sending to an API
toLatinDigits('۰۹۱۲-۳۴۵-۶۷۸۹') // '0912-345-6789'

// Render numbers and money in Persian
formatNumber(2.5, { maximumFractionDigits: 1 }) // '۲٫۵'
formatMoney(1_250_000) // '۱٬۲۵۰٬۰۰۰ تومان'
formatMoney(5_000, { unit: 'ریال' }) // '۵٬۰۰۰ ریال'
toPersianDigits('INV-1405') // 'INV-۱۴۰۵'

// Format Jalali dates (plain yyyy-MM-dd strings are parsed as local dates, no UTC shift)
formatDate('2026-12-01') // '۱۰ آذر ۱۴۰۵'
formatDate(new Date(2026, 11, 1, 14, 30), {
  dateStyle: 'short',
  timeStyle: 'short',
})

// Parse user-typed Jalali dates (accepts Persian/Arabic/Latin digits and / - . separators)
parseJalaliDate('۱۴۰۵/۰۹/۱۰') // Date for 2026-12-01
parseJalaliDate('1405-9-10') // Date for 2026-12-01
parseJalaliDate('1405/12/30') // null (1405 is not a leap year)

// Relative timestamps
formatRelative(Date.now() - 3 * 60 * 60 * 1000) // '۳ ساعت پیش'
formatRelative(Date.now() - 10_000) // 'اکنون'

// Safe local ISO date round-tripping (matches DatePicker's value format)
const iso = toISODate(new Date(2026, 11, 1, 23, 59)) // '2026-12-01'
isISODate(iso) // true
parseISODate(iso) // local midnight Date(2026, 11, 1)
```

> **Why `parseISODate` / `toISODate` matter:** JavaScript's `new Date('2026-12-01')` parses date-only strings as UTC midnight, which can shift backward by a day in negative UTC offsets. `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate`, and `toISODate` always interpret `yyyy-MM-dd` in local time so calendar selections never drift by a day.

## Mobile layouts and translated labels

Use `useIsMobile` for behavior that needs to change below 768 CSS pixels. It returns `false` on the initial render, then reads the viewport in an effect. Use responsive CSS for layout so the first paint is stable.

```tsx
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { UiStringsProvider, enUiStrings } from '@bonyad/ui/lib/ui-strings'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'

function OrderHelp() {
  const mobile = useIsMobile()
  return (
    <UiStringsProvider value={{ ...enUiStrings, Close: 'Dismiss help' }}>
      <Dialog>
        <DialogTrigger>{mobile ? 'Help' : 'Order entry help'}</DialogTrigger>
        <DialogContent>
          <DialogTitle>Order entry</DialogTitle>
          Enter a positive amount and select a delivery date.
        </DialogContent>
      </Dialog>
    </UiStringsProvider>
  )
}
```

An explicit `UiStringsProvider` keeps its overrides even inside a nested `DirectionProvider`. It changes built-in labels, including the accessible name of the close button. Translate your own labels and validation messages separately.

## Next steps

- Learn how `:lang(fa)` and `:lang(en)` font stacks and logical utilities work in [Styling & Theming](/docs/styling).
- Review RTL keyboard navigation and screen-reader rules in [Accessibility](/docs/accessibility).
- Explore the component docs for [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input), and [File Dropzone](/docs/ui/file-dropzone).
