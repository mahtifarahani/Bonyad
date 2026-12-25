# Languages and direction

`@bonyad/ui` and `@bonyad/ravand` work in any language, right to left or left to right. **Reading direction and language are separate:** `DirectionProvider` controls layout and keyboard arrow direction only, while `LocaleProvider` controls built-in component strings, digits, calendars, and currency.

Its data principle stays the same across every language: **display** is localized for the person using the app, while **data** stays machine-friendly (`number`, ISO `"yyyy-MM-dd"` strings, `Date`, and `File[]`).

English (`en-US`, LTR) is the default when no provider is mounted. English and Persian texts ship built in, and Persian gets extra care (Jalali calendar, numbers in words, bundled YekanBakh font). Any other language works with `Intl` formatting and its own `strings` dictionary.

## Language apart from direction

### `DirectionProvider`

Wrap your application in [`DirectionProvider`](/docs/ui/direction) from `@bonyad/ui/direction` and keep its `direction` prop synchronized with `<html dir>`:

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'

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

`DirectionProvider` sets Base UI's reading direction and keeps direction-aware components—such as [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet), and [`Toaster`](/docs/ui/sonner)—in sync:

- **[`Calendar`](/docs/ui/calendar):** maps keyboard arrow keys to the active reading direction (`ArrowLeft` advances to the next day in RTL).
- **[`Carousel`](/docs/ui/carousel):** configures scroll direction, keyboard arrows, and chevron orientation.
- **[`Sidebar`](/docs/ui/sidebar) & [`Sheet`](/docs/ui/sheet):** places `Sidebar` on the inline start (right in RTL, left in LTR) and `Sheet` on the inline end by default.

`DirectionProvider` never changes texts, digits, currency, or calendar. Its `direction` prop defaults to `"ltr"`.

### `LocaleProvider` and `useLocale`

Wrap your application in `LocaleProvider` from `@bonyad/ui/locale` to set the BCP 47 `locale`, optional ISO 4217 `currency`, and optional `strings` (`Partial<UiStrings>`). Keep `<html lang>` in sync with `locale`:

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

// Persian, right to left (also set <html lang="fa" dir="rtl">)
export function PersianApp({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="rtl">
      <LocaleProvider locale="fa-IR">{children}</LocaleProvider>
    </DirectionProvider>
  )
}
```

For any other language, digits, separators, month names, first weekday, and currency symbols come from `Intl`. Pass your own `strings` for built-in component labels (any omitted key falls back to English):

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

// German, left to right (also set <html lang="de" dir="ltr">)
export function GermanApp({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="ltr">
      <LocaleProvider
        locale="de-DE"
        currency="EUR"
        strings={{
          Close: 'Schließen',
          Loading: 'Wird geladen',
          'Pick a date': 'Datum wählen',
        }}
      >
        {children}
      </LocaleProvider>
    </DirectionProvider>
  )
}
```

Nest a `LocaleProvider` inside another when a single region of the page uses a different language or currency. Inside components, call `useLocale()` to format values the same way Bonyad's inputs do:

```tsx
import { useLocale } from '@bonyad/ui/locale'

export function OrderSummary({
  total,
  createdAt,
}: {
  total: number
  createdAt: string
}) {
  const { formatMoney, formatDate } = useLocale()
  return (
    <p>
      {formatMoney(total)} · {formatDate(createdAt)}
    </p>
  )
}
```

### In a Ravand panel (`RavandProvider`)

`RavandProvider` mounts both `DirectionProvider` and `LocaleProvider` for you. It defaults to `locale="en-US"` and `dir={localeDirection(locale)}` (`"ltr"`):

```tsx
// English (default)
<RavandProvider currency="USD" errors={errors}>
  <Outlet />
</RavandProvider>

// Persian (RTL; also set <html lang="fa" dir="rtl">)
<RavandProvider locale="fa-IR" errors={errors}>
  <Outlet />
</RavandProvider>

// Any other language
<RavandProvider
  locale="de-DE"
  currency="EUR"
  strings={{ save: 'Speichern', cancel: 'Abbrechen' }}
  uiStrings={{ Close: 'Schließen', 'Pick a date': 'Datum wählen' }}
  errors={errors}
>
  <Outlet />
</RavandProvider>
```

### Runtime language switching

Use `localeDirection(locale)` from `@bonyad/ui/lib/locale` to derive `'rtl'` or `'ltr'` from a BCP 47 locale tag, and update `document.documentElement.lang`, `document.documentElement.dir`, `DirectionProvider`, and `LocaleProvider` together:

```tsx
import { useEffect, useState } from 'react'
import { DirectionProvider } from '@bonyad/ui/direction'
import { localeDirection } from '@bonyad/ui/lib/locale'
import { LocaleProvider } from '@bonyad/ui/locale'

export function SwitchableShell({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState('en-US')
  const dir = localeDirection(locale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  return (
    <DirectionProvider direction={dir}>
      <LocaleProvider locale={locale}>{children}</LocaleProvider>
    </DirectionProvider>
  )
}
```

Setting `lang` updates the script-aware font stack and informs assistive technologies which pronunciation voice to use, while `dir` and `DirectionProvider` flip layout and portal positioning. For inherently left-to-right values (emails, phone numbers, API keys, SKUs) inside an RTL screen, set `dir="ltr"` directly on the input or text element.

### Choosing digits or calendar in the locale tag

BCP 47 Unicode extensions select another calendar (`ca`) or numbering system (`nu`) without changing the language:

```tsx
// Persian texts with Gregorian dates and Latin digits
<LocaleProvider locale="fa-IR-u-ca-gregory-nu-latn">
  <App />
</LocaleProvider>
```

### Built-in UI strings (`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` exports `UiStrings`, `enUiStrings`, `faUiStrings`, `UiStringsContext`, and `useUiStrings()`. `LocaleProvider` picks `faUiStrings` for `fa-*` locales, `enUiStrings` otherwise, and merges any `strings` override you pass on top.

### Fonts by script

`theme.css` assigns `--ui-font-fa` (YekanBakh) to Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system) to all other languages, based on `lang`—never `dir`. For a script neither stack covers (such as Japanese), target `:lang(...)` after importing `@bonyad/ui/styles.css`:

```css
@import '@bonyad/ui/styles.css';

:lang(ja) {
  --ui-font-sans: 'Noto Sans JP', ui-sans-serif, system-ui, sans-serif;
}
```

### Limits

- **Translations:** only English and Persian strings ship with `@bonyad/ui` and `@bonyad/ravand`. Any other language brings its own `strings` (and `uiStrings` in Ravand); omitted keys fall back to English.
- **Calendars:** `DatePicker` and `DateRangePicker` render Jalali (`persian`) or Gregorian-month calendar grids. Calendars without a grid (such as Hijri or Hebrew) fall back to Gregorian so the picker and formatted date text agree.

## Locale-aware components

`@bonyad/ui` ships locale-aware additions written in shadcn's style and exported flat alongside the base components.

| Component                                       | Import                         | Value contract                                      |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | Provider / hook                                     |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                        |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`           |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (standard DayPicker `selected` / `onSelect`) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                    |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                    |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                    |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (standard `value` / `onChange`)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                            |

All input additions follow a consistent contract:

- **Controlled or uncontrolled:** `value` / `defaultValue` / `onValueChange` (except `PasswordInput`, which uses standard `<input>` `value` / `defaultValue` / `onChange`).
- **Props forward to the focusable element:** `id` (for `FieldLabel htmlFor`), `name`, `aria-invalid`, `onBlur`, and `disabled` work just like native inputs inside [`Field`](/docs/ui/field).
- **Schema-first validation:** components do not enforce business rules like min/max ranges, file size limits, or required errors—keep those in your form schema (for example, Zod).

### `DatePicker` and `DateRangePicker`

Both pickers follow `LocaleProvider` for calendar, month names, weekday names, digits, and first day of week (`۱۰ آذر ۱۴۰۵` in `fa-IR`, `Dec 1, 2026` in `en-US`, `1. Dez. 2026` in `de-DE`). Either way `value` and `onValueChange` use timezone-safe ISO date strings (`"2026-12-01"`) or `null` (`{ from, to? }` for ranges).

- `placeholder` defaults to the active `UiStrings` (`Pick a date` / `'انتخاب تاریخ'`; `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- `DateRangePicker` shows two months side by side on desktop, one on mobile, and defaults `rangeSeparator` to `' – '` (`' تا '` in Persian).
- `calendarProps` forwards any calendar prop (such as `disabled={{ after: new Date() }}` or `captionLayout="dropdown"`).
- Opening the popover places focus directly on the selected day (or today).

```tsx
import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'

export function DeliveryDateField({ invalid }: { invalid?: boolean }) {
  const [date, setDate] = useState<string | null>('2026-12-01')

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor="delivery-date">Delivery date</FieldLabel>
      <DatePicker
        id="delivery-date"
        value={date}
        onValueChange={setDate}
        aria-invalid={invalid || undefined}
        calendarProps={{ disabled: { before: new Date(2026, 0, 1) } }}
      />
      {invalid && <FieldError>Select a delivery date.</FieldError>}
    </Field>
  )
}
```

### `NumberInput`, `NumberStepper`, and `useNumberInput`

Built on [raqam](https://github.com/47vigen/raqam)'s `useNumberField` and rendered with shadcn's `Input` (or `InputGroup` for `NumberStepper`). They accept Persian (`۰–۹`), Arabic (`٠–٩`), and Latin (`0–9`) digits in every locale, display digits and separators according to `LocaleProvider` (or a per-input `locale` override), and report a JavaScript `number` (or `null` when empty).

- `grouping`: inserts thousands separators while typing (`1,250,000` in `en-US`, `1.250.000` in `de-DE`, `۱٬۲۵۰٬۰۰۰` in `fa-IR`) and preserves the caret position.
- `decimal`: allows a fractional part and switches `inputMode` from `'numeric'` to `'decimal'`.
- `min`, `max`, `step`: ArrowUp / ArrowDown add `step` (Shift: ×10) and stop at the bounds; typed values outside them clamp on blur.
- `useNumberInput` is exported so you can reuse the exact same behavior inside custom `<input>` wrappers.

```tsx
import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export function WeightField() {
  const [weight, setWeight] = useState<number | null>(2.5)

  return (
    <Field>
      <FieldLabel htmlFor="weight">Package weight (kg)</FieldLabel>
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

Wraps `useNumberInput` inside [`InputGroup`](/docs/ui/input-group) with `grouping` enabled and a currency unit addon at the inline end.

- `unit` defaults to the symbol of `LocaleProvider`'s `currency` (for example `€` for `EUR`, `$` for `USD`), `'تومان'` in Persian when no `currency` is set, or nothing if neither is set. Pass `unit` to display any custom label or `React.ReactNode`.
- Currencies with cents automatically enable `decimal` (`decimal={false}` turns it off).

```tsx
import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export function PriceField() {
  const [price, setPrice] = useState<number | null>(1_250_000)

  return (
    <Field>
      <FieldLabel htmlFor="price">Total</FieldLabel>
      <MoneyInput id="price" value={price} onValueChange={setPrice} />
    </Field>
  )
}
```

### `PasswordInput`

An [`InputGroup`](/docs/ui/input-group) containing a `dir="ltr"` password `<input>` and an inline-end show/hide toggle button with `aria-pressed`.

- `toggleLabel` overrides the toggle button's accessible label (defaults to `UiStrings['Show password']`).
- Uses standard `<input>` props (`value`, `defaultValue`, `onChange`, `autoComplete`).

### `FileDropzone`

A drag-and-drop upload area and chosen-file list built from [`Empty`](/docs/ui/empty) and [`Item`](/docs/ui/item). The native file input stays hidden (`tabIndex={-1}`, `aria-hidden`) while `id` attaches to the keyboard-reachable trigger button.

- `value` / `defaultValue` / `onValueChange`: `File[]`
- `accept`, `multiple` (defaults to `false`), `disabled`
- Default labels (`title`, `description`, `buttonLabel`, `removeLabel`) come from `LocaleProvider`'s `UiStrings`, and file sizes format with `Intl.NumberFormat` in the active locale (`12 kB` in `en-US`, `۱۲ کیلوبایت` in `fa-IR`).

## Locale formatting helpers (`@bonyad/ui/lib/locale`)

Inside React components, prefer `useLocale()` from `@bonyad/ui/locale`. Outside React (charts, servers, tests), import from `@bonyad/ui/lib/locale`:

| Function           | Signature                                                                         | Example output                                                                      |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **Why `parseISODate` / `toISODate` matter:** JavaScript's `new Date('2026-12-01')` parses date-only strings as UTC midnight, which can shift backward by a day in negative UTC offsets. `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate`, and `toISODate` always interpret `yyyy-MM-dd` in local time so calendar selections never drift by a day.

## Persian support

Persian receives built-in strings (`faUiStrings` and `faRavandStrings`), bundled YekanBakh typography, Jalali calendar grids, and Persian-only helpers.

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

### Persian-only helpers (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` stays available for Persian-only apps and utilities specific to Persian (always formatting in `fa-IR`, plus `numberToWords` and `parseJalaliDate`):

| Function          | Signature                                                                           | Example output                                          |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`, `isISODate`, `toISODate`, and `parseISODate` are also re-exported from `@bonyad/ui/lib/persian`.

## Mobile layouts and scoped label overrides

Use `useIsMobile` for behavior that needs to change below 768 CSS pixels. It returns `false` on the initial render, then reads the viewport in an effect. Use responsive CSS for layout so the first paint is stable.

Nest a `LocaleProvider` with `strings` to override built-in labels inside one component or subtree without changing the outer locale:

```tsx
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { LocaleProvider } from '@bonyad/ui/locale'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'

function OrderHelp() {
  const mobile = useIsMobile()
  return (
    <LocaleProvider strings={{ Close: 'Dismiss help' }}>
      <Dialog>
        <DialogTrigger>{mobile ? 'Help' : 'Order entry help'}</DialogTrigger>
        <DialogContent>
          <DialogTitle>Order entry</DialogTitle>
          Enter a positive amount and select a delivery date.
        </DialogContent>
      </Dialog>
    </LocaleProvider>
  )
}
```

## Next steps

- Learn how script-aware font stacks and logical utilities work in [Styling & Theming](/docs/styling).
- Review RTL/LTR keyboard navigation and screen-reader rules in [Accessibility](/docs/accessibility).
- Explore the component docs for [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input), and [File Dropzone](/docs/ui/file-dropzone).
