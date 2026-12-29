# @bonyad/ui

[![npm version](https://img.shields.io/npm/v/@bonyad/ui?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui)
[![license](https://img.shields.io/npm/l/@bonyad/ui)](https://github.com/mahtifarahani/Bonyad)

**shadcn/ui on UI SDK for React apps in any language, RTL or LTR — packaged, themed, and shipped with locale-aware date, number, and money inputs.**

[Website](https://bonyad-landing.vercel.app) · [Getting Started](https://bonyad-landing.vercel.app/docs/start) · [Languages & Direction](https://bonyad-landing.vercel.app/docs/persian) · [Styling](https://bonyad-landing.vercel.app/docs/styling) · [GitHub](https://github.com/mahtifarahani/Bonyad)

---

## Which packages do you need?

**Start here.** `@bonyad/ui` is the component library every Bonyad app and panel depends on. Two packages go into the app, and two are dev tools for whoever writes the code. All four share one version number; keep them on the same one.

| Package                                                                  | What it is                                                                                                                                | Where                                             | When                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| **`@bonyad/ui`**                                                         | The components (shadcn on UI SDK), theme, languages                                                                                       | App dependency                                    | Always: start here                              |
| [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand)         | Completes `@bonyad/ui` for admin panels: routes, tables, forms, layouts, dialogs on TanStack                                              | App dependency, on top of `@bonyad/ui` (required) | When you build a panel                          |
| [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp)         | Teaches an AI assistant `@bonyad/ui`, and checks its work (`ui_doctor` / `bonyad-ui doctor`)                                              | Assistant's MCP config, never imported by the app | With `@bonyad/ui`, when you use an AI assistant |
| [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) | Teaches an AI assistant `@bonyad/ravand` with tested recipes; also the `ravand` CLI (`ravand add`, `ravand check`), useful without AI too | MCP config; dev dependency for the CLI            | With `@bonyad/ravand`                           |

Two paths:

1. **A site or app:** `@bonyad/ui` + `@bonyad/ui-mcp`
2. **An admin panel:** `@bonyad/ui` + `@bonyad/ravand` + `@bonyad/ui-mcp` + `@bonyad/ravand-mcp`

For a site or app:

```bash
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
pnpm add -D tailwindcss @tailwindcss/vite
```

If you write code with an AI assistant (Claude Code, Cursor, Codex, …), add `@bonyad/ui-mcp` to its MCP config too (your app runs without it, and installing an MCP package does nothing until it is configured):

```bash
# Claude Code (for Cursor, Codex, etc. add `bonyad-ui` to .mcp.json — see @bonyad/ui-mcp)
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
```

Building an admin panel? Add [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand) on top of `@bonyad/ui`, plus [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) for the CLI and panel recipes.

---

## Why install `@bonyad/ui`?

Copy-pasting shadcn/ui works well in a single prototype. Across real production apps — especially products supporting RTL and LTR layouts or localized inputs — the cracks show up fast:

- **Copy-paste drift across apps:** Copy `button.tsx`, `dialog.tsx`, and `sidebar.tsx` into three apps and within months you have three incompatible forks, duplicated RTL bug fixes, and painful upgrades.
- **Locale and RTL friction:** Every team ends up rebuilding locale-aware date pickers (including Jalali), ISO-safe dates, Persian/Arabic/Latin digit normalization, money inputs, RTL sidebar edge-case fixes, and script-aware font loading.
- **Custom design systems fight developers and AI:** Proprietary UI libraries invent custom token names and prop APIs that new engineers have to relearn and coding assistants constantly hallucinate.

`@bonyad/ui` gives you **53 shadcn/ui components on UI SDK** plus **Bonyad's locale-aware & admin additions**, a **HeroUI-inspired theme**, and the **YekanBakh variable font** inside one versioned, tree-shakeable npm package.

## Why adopt this architecture?

Every structural decision in `@bonyad/ui` is designed for long-term maintainability and zero lock-in:

1. **It _is_ shadcn/ui — zero custom API to learn.**
   Nothing is renamed or wrapped in a proprietary abstraction. Every example from the official shadcn/ui docs works after a single import change:

   ```diff
   - import { Button } from "@/components/ui/button"
   + import { Button } from "@bonyad/ui/button"
   ```

   Because it stays faithful to shadcn/ui and UI SDK, both your engineers and your AI coding tools already know how to use it.

2. **One subpath per component, no root barrel.**
   You import `@bonyad/ui/button` or `@bonyad/ui/dialog`, never from `@bonyad/ui`. That keeps dev-server startup fast, guarantees clean tree-shaking, and makes bundle dependencies explicit.

3. **Add, never fork — with an instant eject hatch.**
   The 53 base components are generated by the shadcn CLI (`ui-sdk-vega`, `rtl`, Tabler icons), then get Bonyad's documented patches (theme, RTL, accessibility); CI checks that nobody edits the result by hand. Bonyad's additions (`DatePicker`, `MoneyInput`, `NumberInput`, `FileDropzone`, etc.) live cleanly alongside them in the exact same style. Need to customize one component for a single app? Copy just that component into your repo with the shadcn CLI and keep importing the other 52 from `@bonyad/ui`.

4. **Any language, RTL or LTR, set separately.**
   Logical Tailwind utilities (`ms-`, `ps-`, `start-`, `end-`) and `<html dir>` with `DirectionProvider` control layout and arrow keys. `LocaleProvider` controls language, built-in UI strings, digits, calendars, and currency independently. Script-aware font stacks (`--ui-font-fa` for Arabic-script languages, `--ui-font-en` for others) follow `lang`. English and Persian texts are built in; any other language brings its own.

5. **Minimal, predictable styling (`tailwind-variants` + one theme file).**
   `cva`, `clsx`, and `@/lib/utils` are replaced with `tv` and `cn` from [`tailwind-variants`](https://www.tailwind-variants.org). Brand customization lives in CSS variables with WCAG AA light-mode contrast fixes and four status colours (`success`, `warning`, `info`, `destructive`).

6. **AI-native out of the box.**
   The package ships `llms.txt`, `llms-full.txt`, per-component `docs/*.md`, `AGENTS.md`, and Agent Skills — and pairs with [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp) for live English/Persian component search and automated setup checks.

---

## By the numbers: faster UI for humans & AI

- **82 ready-to-use components in one install:** 53 shadcn/ui components on UI SDK plus 29 Bonyad additions (Jalali and Gregorian date pickers, number & money inputs, tree, stepper, timeline, tags, colour picker, image cropper, …) and locale / Persian formatting utilities.
- **1 CSS import, 2-minute setup:** `@import '@bonyad/ui/styles.css'` bundles Tailwind 4 `@source`, theme tokens, WCAG AA contrast fixes, and the YekanBakh variable font — eliminating days of per-app RTL, calendar, digit, and font setup.
- **Proven even with free & Flash-tier AI models:** Because `@bonyad/ui` preserves standard shadcn/ui conventions and pairs with `@bonyad/ui-mcp`, **6 / 6** recorded [Sketch](https://github.com/mahtifarahani/Bonyad/tree/main/apps/sketch) admin panel builds running on **free / low-cost Flash models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) assembled accessible Persian RTL screens (tables, dialogs, Jalali date pickers, status badges) in **1.6 – 4.4 minutes** (fastest first green preview in **35 seconds**), with **20 / 20 lint and runtime issues caught and self-healed automatically (100%)**.

---

## Install

Requires **React 19+**, **Tailwind CSS 4.3+**, and **Node 22+**. Works in Chrome and Edge 111+, Firefox 128+ and Safari 16.4+. What a version number promises: [Versioning](https://github.com/mahtifarahani/Bonyad/blob/main/docs/versioning.md).

```bash
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
pnpm add -D tailwindcss @tailwindcss/vite
```

Install the library behind a component when you import from it yourself: `sonner` (`toast`), `date-fns` or `react-day-picker`.

If you use an AI assistant, add `@bonyad/ui-mcp` to its MCP config (`claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp`).

## 2-minute setup

### 1. Import the stylesheet once

```css
/* src/index.css — includes Tailwind, theme tokens, YekanBakh, and package @source */
@import '@bonyad/ui/styles.css';
```

You don't need `@import 'tailwindcss';` or a manual `@source` directive — `@bonyad/ui/styles.css` handles both automatically, and bundles the YekanBakh variable font.

### 2. Set document language and direction

```html
<!-- English / LTR -->
<html lang="en" dir="ltr">
  <!-- Or Persian / RTL -->
  <html lang="fa" dir="rtl">
    <!-- Or any other language, e.g. German / LTR or Arabic / RTL -->
    <html lang="de" dir="ltr">
```

### 3. Wrap your app root

Without a `LocaleProvider` or `DirectionProvider`, components default to English (`en-US`), left to right. Set direction with `DirectionProvider` and language with `LocaleProvider` independently:

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

createRoot(root).render(
  <DirectionProvider direction="rtl">
    <LocaleProvider locale="fa-IR">
      <App />
    </LocaleProvider>
  </DirectionProvider>,
)
```

### Next.js (App Router)

Use `@tailwindcss/postcss` instead of the Vite plugin, import the stylesheet in `app/layout.tsx`, and put the same providers there. Pages can stay server components: the components that need the browser mark themselves with `"use client"`.

```tsx
// app/layout.tsx
import './globals.css' // @import '@bonyad/ui/styles.css';

import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <DirectionProvider direction="rtl">
          <LocaleProvider locale="fa-IR">{children}</LocaleProvider>
        </DirectionProvider>
      </body>
    </html>
  )
}
```

As in every Next.js app, a file that passes a function (`onClick`, `onValueChange`, a `className` function) or calls a hook needs its own `'use client'`.

---

## Languages and direction

Reading direction (`DirectionProvider` and `<html dir>`) and language (`LocaleProvider` and `<html lang>`) are separate. The direction controls layout and keyboard arrows only; it never changes texts, digits, currencies, or calendars. `LocaleProvider` controls built-in component strings, number/money/date formatting, and date picker calendars.

### Persian (RTL)

Set `<html lang="fa" dir="rtl">` and wrap with both providers. Built-in Persian strings, Persian digits, Jalali dates, and toman as the default money unit activate automatically:

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

export function PersianRoot({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="rtl">
      <LocaleProvider locale="fa-IR">{children}</LocaleProvider>
    </DirectionProvider>
  )
}
```

### English (LTR)

English (`en-US`, LTR) is the default when no providers are mounted. Set `<html lang="en" dir="ltr">`, and pass a `currency` if your app formats money:

```tsx
import { LocaleProvider } from '@bonyad/ui/locale'

export function EnglishRoot({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider locale="en-US" currency="USD">
      {children}
    </LocaleProvider>
  )
}
```

### Any other language

Digits, separators, month names, first weekday, and currency symbols come from `Intl` for any BCP 47 locale. Pass your own `strings` for built-in component labels (any omitted key falls back to English):

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'

export function GermanRoot({ children }: { children: React.ReactNode }) {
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

### Switching language at run time

Use `localeDirection(locale)` from `@bonyad/ui/lib/locale` to derive `'rtl'` or `'ltr'` when the user switches language, and keep `<html>` in sync:

```tsx
import { useEffect, useState } from 'react'
import { DirectionProvider } from '@bonyad/ui/direction'
import { localeDirection } from '@bonyad/ui/lib/locale'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import { LocaleProvider } from '@bonyad/ui/locale'

const STRINGS: Record<string, Partial<UiStrings>> = {
  'de-DE': { Close: 'Schließen', 'Pick a date': 'Datum wählen' },
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState('en-US')
  const dir = localeDirection(locale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  return (
    <DirectionProvider direction={dir}>
      <LocaleProvider locale={locale} strings={STRINGS[locale]}>
        <button type="button" onClick={() => setLocale('fa-IR')}>
          فارسی
        </button>
        {children}
      </LocaleProvider>
    </DirectionProvider>
  )
}
```

### Choosing digits or calendar in the locale tag

A locale brings its calendar: Jalali for `fa-IR`, Buddhist for `th-TH`, Gregorian for most others, `ar-SA` included. Hijri and Hebrew can't be shown and become Gregorian. BCP 47 Unicode extensions select other digits (`nu`) or another calendar (`ca`) without changing the language:

```tsx
// Persian texts with Gregorian calendar and Latin digits
;<LocaleProvider locale="fa-IR-u-ca-gregory-nu-latn">
  <App />
</LocaleProvider>
```

### Font for another script

`theme.css` picks `--ui-font-fa` (YekanBakh) for Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system) for every other language. For another script such as Japanese or Cyrillic, target `:lang(...)` after importing `@bonyad/ui/styles.css`:

```css
@import '@bonyad/ui/styles.css';

:lang(ja) {
  --ui-font-sans: 'Noto Sans JP', ui-sans-serif, system-ui, sans-serif;
}
```

### Limits

- Only English and Persian built-in strings (`enUiStrings`, `faUiStrings`) ship with `@bonyad/ui`. Other languages need their own `strings` dictionary (missing keys fall back to English).
- Date pickers render Jalali (`persian`) or Gregorian-month calendar grids. Other calendars (such as Hijri or Hebrew) fall back to Gregorian so the calendar grid and formatted dates stay consistent.

---

## Moving from shadcn/ui

| Standard shadcn/ui                    | `@bonyad/ui`                  |
| ------------------------------------- | ----------------------------- |
| `@/components/ui/<name>`              | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                  | `@bonyad/ui/hooks/use-mobile` |
| `cn` from `@/lib/utils`               | `cn` from `tailwind-variants` |
| `cva` from `class-variance-authority` | `tv` from `tailwind-variants` |
| Icons (`lucide-react`)                | `@tabler/icons-react`         |

> **Note on composition:** `@bonyad/ui` uses [UI SDK](https://ui-sdk.dev), not Radix or Base UI. Compose triggers and links with the `render` prop instead of `asChild` (e.g. `<DialogTrigger render={<Button variant="outline" />} />`).

---

## Bonyad additions

Components shadcn/ui doesn't ship live right alongside the base primitives and follow the exact same conventions:

| Import                         | What it provides                                                                                                                                             | Value type                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| `@bonyad/ui/locale`            | `LocaleProvider` and `useLocale()` for locale-driven texts, numbers, money, dates, and calendars                                                             | Provider / hook                |
| `@bonyad/ui/jalali-calendar`   | shadcn `Calendar` in the Jalali calendar (Persian month/weekday names, Persian digits, Saturday-first, RTL)                                                  | `Date` (DayPicker)             |
| `@bonyad/ui/date-picker`       | Popover + Button + locale-aware calendar (Jalali in `fa-IR`, Gregorian in `en-US`, `de-DE`, …) returning timezone-safe ISO strings                           | ISO `"yyyy-MM-dd"` \| `null`   |
| `@bonyad/ui/date-range-picker` | Two-month date range selector following `LocaleProvider`                                                                                                     | `{ from, to? }` ISO \| `null`  |
| `@bonyad/ui/date-input`        | A date typed part by part (UI SDK): Jalali in `fa-IR` (۱۴۰۵/۱۰/۰۶), Gregorian elsewhere; takes Persian, Arabic and Latin digits, and a pasted date           | ISO `"yyyy-MM-dd"` \| `null`   |
| `@bonyad/ui/time-input`        | A time typed part by part (UI SDK): 24 or 12 hours by the locale, in its digits                                                                              | `"HH:mm"` \| `null`            |
| `@bonyad/ui/number-input`      | `Input` powered by [raqam](https://github.com/47vigen/raqam): accepts Persian, Arabic, and Latin digits, displays the locale's digits, `grouping`, `decimal` | `number \| null`               |
| `@bonyad/ui/number-stepper`    | Quantity stepper (`-` / input / `+`) built with raqam inside `InputGroup`: stops at `min`/`max`, locale-aware digits and button labels                       | `number \| null`               |
| `@bonyad/ui/autocomplete`      | Free text with suggestions on UI SDK: the value is the text, not a choice as in `Combobox`. Local or server items, groups; a drawer on a phone               | `string`                       |
| `@bonyad/ui/token-input`       | Tags, emails or codes as chips: Enter, `,` or «،», paste a list; repeated and invalid tokens shown, `max`, `suggestions`                                     | `string[]`                     |
| `@bonyad/ui/trigger-menu`      | `@` mentions and `/` commands in a `Textarea`, with the list at the caret (on a phone too)                                                                   | the text (`string`)            |
| `@bonyad/ui/money-input`       | Grouped `NumberInput` inside an `InputGroup` with currency addon (the `currency` symbol, «تومان» in Persian without a currency, or a custom `unit`)          | `number \| null`               |
| `@bonyad/ui/password-input`    | `InputGroup` with an accessible show/hide toggle (`aria-pressed`)                                                                                            | `string`                       |
| `@bonyad/ui/file-dropzone`     | Drag-and-drop area + file picker + `Item` preview list                                                                                                       | `File[]`                       |
| `@bonyad/ui/color-picker`      | Area, hue, code field, and optional transparency, ready colors and eyedropper (UI SDK)                                                                       | hex `string`                   |
| `@bonyad/ui/image-cropper`     | Cuts a product photo or avatar: move, resize, zoom, rotate, flip, `aspectRatio`; `cropImage` gives the new `File` (UI SDK)                                   | `ImageCrop` \| `File`          |
| `@bonyad/ui/bottom-navigation` | Mobile bottom navigation bar (`floating` & `docked`, sliding pill indicator, spring icon lift, `mobileOnly`, and Apple iOS safe-area insets)                 | Composable (`render` prop)     |
| `@bonyad/ui/tree`              | A hierarchy that opens and closes: single or multiple selection, checkboxes with a mixed parent, children loaded from the server                             | `string \| null` or `string[]` |
| `@bonyad/ui/listbox`           | The open list of a `Select` on the page: one or several choices, groups, icons, scrolling                                                                    | `string \| null` or `string[]` |
| `@bonyad/ui/toolbar`           | A bar of `Button`, `Toggle`, `ToggleGroup`, `Select` and menus with one tab stop and arrow keys                                                              | Composable (`render` prop)     |
| `@bonyad/ui/waterfall`         | A request trace: spans as bars on one time axis, nested, with the locale's digits                                                                            | `string \| null` (the span)    |
| `@bonyad/ui/stepper`           | Multi-step flow (horizontal & vertical) with done, current, error and disabled steps, RTL connectors, and locale digits                                      | `string \| null`               |
| `@bonyad/ui/tour`              | A guided tour: dims the page, lights up one element after another, and explains each in a card (a drawer on phones)                                          | `open` / `onOpenChange`        |
| `@bonyad/ui/timeline`          | Chronological event list (order history, activity log) with status dots or icons by meaning, current marker, and locale dates                                | Composable                     |
| `@bonyad/ui/rating`            | Star rating (`1`–`5`, interactive `radiogroup` or read-only with halves/averages) filling from the inline start in RTL/LTR                                   | `number \| null`               |
| `@bonyad/ui/meter`             | Scalar measurement in a known range (stock, quota) with `low` / `high` / `optimum` status colours; sibling of `Progress`                                     | `number`                       |
| `@bonyad/ui/segmented-control` | Single-choice `radiogroup` with a sliding capsule indicator (for form/setting values, unlike `Tabs` navigation or `ToggleGroup` toggles)                     | `string \| null`               |
| `@bonyad/ui/truncate`          | Single-line ellipsis text that shows the full text in a `Tooltip` on hover or focus only when actually overflowing                                           | Composable (`render` prop)     |

All additions:

- Use a clean `value` / `defaultValue` / `onValueChange` API (`PasswordInput` keeps standard `value` / `onChange`).
- Forward remaining props (`id`, `aria-invalid`, `onBlur`, `disabled`) straight to the focusable control so shadcn's `<Field>` works identically.
- Keep validation in your form schema rather than hardcoding business rules inside UI inputs.

```tsx
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'

;<Field data-invalid={invalid}>
  <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
  <DatePicker
    id="delivery-date"
    aria-invalid={invalid}
    value={date}
    onValueChange={setDate}
  />
  <FieldError>تاریخ تحویل را انتخاب کنید.</FieldError>
</Field>
```

### Locale and Persian formatting utilities

Inside React components, call `useLocale()` from `@bonyad/ui/locale` to format numbers, money, dates, relative times, and digits for the active `LocaleProvider`. Outside React (charts, servers, tests), use `@bonyad/ui/lib/locale`:

| Function                                 | Example                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters(locale, { currency })` | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection(locale)`                | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale(locale)`                  | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit(locale, currency)`            | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`                          | `toLatinDigits('۰۹۱۲')` → `'0912'`                                                  |
| `toISODate`, `parseISODate`, `isISODate` | Local `yyyy-MM-dd` ↔ `Date` with no timezone shift                                  |

For Persian-only apps and helpers specific to Persian (numbers in words, typed Jalali dates), `@bonyad/ui/lib/persian` stays available and always formats in `fa-IR`:

| Function                                 | Example                                                         |
| ---------------------------------------- | --------------------------------------------------------------- |
| `toLatinDigits`, `toPersianDigits`       | `toLatinDigits('۰۹۱۲')` → `'0912'`                              |
| `formatNumber`, `formatMoney`            | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`                    |
| `numberToWords`                          | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`                |
| `formatDate`                             | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`                    |
| `parseJalaliDate`                        | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (or `null` if invalid) |
| `formatRelative`                         | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`                |
| `toISODate`, `parseISODate`, `isISODate` | Local `yyyy-MM-dd` ↔ `Date` with no timezone shift              |

---

## Theme & typography

`@bonyad/ui/styles.css` layers a single brand file (`theme.css`) on top of shadcn's neutral base:

- **`--primary`**: electric blue (HeroUI-inspired), tuned for light and dark mode.
- **`--secondary`**: soft neutral surface used by `Button` and `Badge`.
- **WCAG AA contrast**: light-mode `--muted-foreground` and `--destructive` are adjusted to pass AA contrast.
- **Status colours by meaning**: `success` (done, approved), `warning` (needs attention), `info` (in progress) and `destructive` (error, delete), as classes (`text-success`) and as `color` on `Button`, `Badge` and `Alert`.
- **Shape and colour apart**: `variant` is the shape and `color` the colour, so they combine: `<Button variant="outline" color="success">`, `<Badge variant="secondary" color="warning">`. Both read the tokens, so overriding `--success` changes it everywhere.

### Re-branding or changing fonts

Override tokens right after importing `@bonyad/ui/styles.css`. Font stacks follow `lang` by script (`--ui-font-fa` with YekanBakh for Arabic-script languages `fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`; `--ui-font-en` with Inter / system for every other language), so an island in another language inside a page switches fonts cleanly:

```css
@import '@bonyad/ui/styles.css';

@font-face {
  font-family: 'Vazirmatn';
  src: url('./fonts/Vazirmatn[wght].woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

:root:not(.dark) {
  --primary: oklch(0.5 0.15 160);
  --secondary: oklch(0.94 0.03 160);
}
.dark {
  --primary: oklch(0.7 0.17 160);
  --secondary: oklch(0.3 0.03 160);
}
:root {
  --ui-font-fa: 'Vazirmatn', ui-sans-serif, system-ui, sans-serif;
}
```

> Keep `secondary` soft (low chroma, like `oklch(0.94 0.03 150)`): it is the surface of every neutral badge and quiet button, so a vivid colour such as yellow makes them all look like warnings. A strong second brand colour belongs in your own token, not here.

> Override `--ui-font-fa` or `--ui-font-en` on `:root` instead of `--font-sans` or `--ui-font-sans`. For a third script (such as Japanese), set `--ui-font-sans` inside `:lang(ja)`. YekanBakh is only downloaded when a font stack actually references it.

---

## Ejecting a single component

Need custom behavior in one app without giving up the rest of the library?

1. Copy the component into your app using the bundled shadcn preset (`@bonyad/ui/configs/components.json`):

   ```bash
   npx shadcn@latest add button
   ```

2. Edit your local copy and import it where needed. Everything else stays on `@bonyad/ui/<name>`.

## Shared config presets

`@bonyad/ui/configs/*` also exports ready-to-use tooling presets: `tsconfig.react.json`, `components.json`, `oxlintrc.json`, `oxfmtrc.json`, `commitlint.config.mjs`, and `lint-staged.json`.

---

## How components stay faithful to upstream shadcn

To prevent divergence and make upstream updates predictable, the 53 base components in `@bonyad/ui` are **never edited by hand**. They are generated by a reproducible pipeline (`pnpm shadcn:sync`, enforced in CI by `pnpm shadcn:check`) that:

1. Generates components from the pinned shadcn CLI (`ui-sdk-vega`, `rtl`, Tabler icons).
2. Runs one codemod to convert `cva`/`cn` to `tailwind-variants`.
3. Wires component UI strings through `UiStringsContext` (controlled by `LocaleProvider`, defaulting to English).
4. Marks the components that use hooks with `"use client"`, so they work in React Server Components.
5. Applies the patches in [`packages/ui/patches`](https://github.com/mahtifarahani/Bonyad/tree/main/packages/ui/patches). They carry Bonyad's look (sizes, surfaces, the `color` prop) and fixes for RTL, accessibility and UI SDK. Each one says why it exists and when it can go.

So the names, props and markup are shadcn's, while the default look and some class names are not: a component copied from ui.shadcn.com sits beside these, but does not look identical.
