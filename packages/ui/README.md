# @bonyad/ui

[![npm version](https://img.shields.io/npm/v/@bonyad/ui?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui)
[![license](https://img.shields.io/npm/l/@bonyad/ui)](https://github.com/mahtifarahani/Bonyad)

**Production-ready shadcn/ui on Base UI for bilingual (RTL & LTR) React apps — packaged, themed, and shipped with first-class Persian inputs.**

[Website](https://bonyad-landing.vercel.app) · [Getting Started](https://bonyad-landing.vercel.app/docs/start) · [Persian Inputs](https://bonyad-landing.vercel.app/docs/persian) · [Styling](https://bonyad-landing.vercel.app/docs/styling) · [GitHub](https://github.com/mahtifarahani/Bonyad)

---

## Why install `@bonyad/ui`?

Copy-pasting shadcn/ui works well in a single prototype. Across real production apps — especially bilingual Persian/English products — the cracks show up fast:

- **Copy-paste drift across apps:** Copy `button.tsx`, `dialog.tsx`, and `sidebar.tsx` into three apps and within months you have three incompatible forks, duplicated RTL bug fixes, and painful upgrades.
- **Bilingual & Persian friction:** Every team ends up rebuilding the same Jalali calendar, ISO-safe date pickers, Persian/Arabic/Latin digit normalization, Toman money inputs, RTL sidebar edge-case fixes, and font loading.
- **Custom design systems fight developers and AI:** Proprietary UI libraries invent custom token names and prop APIs that new engineers have to relearn and coding assistants constantly hallucinate.

`@bonyad/ui` gives you **55 unmodified shadcn/ui components on Base UI** plus **7 Persian & admin additions**, a **HeroUI-inspired theme**, and the **YekanBakh variable font** inside one versioned, tree-shakeable npm package.

## Why adopt this architecture?

Every structural decision in `@bonyad/ui` is designed for long-term maintainability and zero lock-in:

1. **It _is_ shadcn/ui — zero custom API to learn.**
   Nothing is renamed or wrapped in a proprietary abstraction. Every example from the official shadcn/ui docs works after a single import change:

   ```diff
   - import { Button } from "@/components/ui/button"
   + import { Button } from "@bonyad/ui/button"
   ```

   Because it stays faithful to shadcn/ui and Base UI, both your engineers and your AI coding tools already know how to use it.

2. **One subpath per component, no root barrel.**
   You import `@bonyad/ui/button` or `@bonyad/ui/dialog`, never from `@bonyad/ui`. That keeps dev-server startup fast, guarantees clean tree-shaking, and makes bundle dependencies explicit.

3. **Add, never fork — with an instant eject hatch.**
   The 55 base components are generated directly by the shadcn CLI (`base-vega`, `rtl`, Tabler icons) and verified in CI for zero hand-edits. Persian components (`DatePicker`, `MoneyInput`, `NumberInput`, `FileDropzone`, etc.) live cleanly alongside them in the exact same style. Need to customize one component for a single app? Copy just that component into your repo with the shadcn CLI and keep importing the other 54 from `@bonyad/ui`.

4. **Built for RTL & LTR from day one.**
   Logical Tailwind utilities (`ms-`, `ps-`, `start-`, `end-`), Base UI's `DirectionProvider`, language-aware font stacks (`--ui-font-fa` and `--ui-font-en`), and automatic UI string localization (Persian in RTL, English in LTR) work out of the box.

5. **Minimal, predictable styling (`tailwind-variants` + one theme file).**
   `cva`, `clsx`, and `@/lib/utils` are replaced with `tv` and `cn` from [`tailwind-variants`](https://www.tailwind-variants.org). Brand customization lives in CSS variables with WCAG AA light-mode contrast fixes and four status colours (`success`, `warning`, `info`, `destructive`).

6. **AI-native out of the box.**
   The package ships `llms.txt`, `llms-full.txt`, per-component `docs/*.md`, `AGENTS.md`, and Agent Skills — and pairs with [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp) for live English/Persian component search and automated setup checks.

---

## By the numbers: faster UI for humans & AI

- **62 ready-to-use components in one install:** 55 unmodified shadcn/ui components on Base UI plus **7 Persian & admin additions** (~780 lines of tested Jalali calendar, ISO-safe date/range pickers, `raqam`-powered number & Toman money inputs, password input, and file dropzone) and Persian formatting/date utilities.
- **1 CSS import, 2-minute setup:** `@import '@bonyad/ui/styles.css'` bundles Tailwind 4 `@source`, theme tokens, WCAG AA contrast fixes, and the YekanBakh variable font — eliminating days of per-app RTL, calendar, digit, and font setup.
- **Proven even with free & Flash-tier AI models:** Because `@bonyad/ui` preserves standard shadcn/ui + Base UI conventions and pairs with `@bonyad/ui-mcp`, **6 / 6** recorded [Sketch](https://github.com/mahtifarahani/Bonyad/tree/main/apps/sketch) admin panel builds running on **free / low-cost Flash models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) assembled accessible Persian RTL screens (tables, dialogs, Jalali date pickers, status badges) in **1.6 – 4.4 minutes** (fastest first green preview in **35 seconds**), with **20 / 20 lint and runtime issues caught and self-healed automatically (100%)**.

---

## Install

Requires **React 19+**, **Tailwind CSS 4.3+**, and **Node 22+**.

```bash
pnpm add @bonyad/ui @tabler/icons-react
pnpm add -D tailwindcss @tailwindcss/vite
```

## 2-minute setup

### 1. Import the stylesheet once

```css
/* src/index.css — includes Tailwind, theme tokens, YekanBakh, and package @source */
@import '@bonyad/ui/styles.css';
```

You don't need `@import 'tailwindcss';` or a manual `@source` directive — `@bonyad/ui/styles.css` handles both automatically, and bundles the YekanBakh variable font.

### 2. Set document language and direction

```html
<!-- Persian / RTL -->
<html lang="fa" dir="rtl">
  <!-- Or English / LTR -->
  <html lang="en" dir="ltr">
```

### 3. Wrap your app root

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { TooltipProvider } from '@bonyad/ui/tooltip'

createRoot(root).render(
  <DirectionProvider direction="rtl">
    {/* Use "ltr" to match <html dir="ltr"> */}
    <TooltipProvider>
      <App />
    </TooltipProvider>
  </DirectionProvider>,
)
```

`DirectionProvider` automatically switches internal accessibility labels (such as close buttons, pagination, and mobile sidebar labels) and default texts between Persian (`rtl`) and English (`ltr`). The date pickers and chart axes follow it too: Jalali dates and Persian digits in `rtl`, Gregorian dates and Latin digits in `ltr` (values stay ISO dates and numbers). To customize them further, wrap with `UiStringsProvider` from `@bonyad/ui/lib/ui-strings`.

---

## Moving from shadcn/ui

| Standard shadcn/ui                    | `@bonyad/ui`                  |
| ------------------------------------- | ----------------------------- |
| `@/components/ui/<name>`              | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                  | `@bonyad/ui/hooks/use-mobile` |
| `cn` from `@/lib/utils`               | `cn` from `tailwind-variants` |
| `cva` from `class-variance-authority` | `tv` from `tailwind-variants` |
| Icons (`lucide-react`)                | `@tabler/icons-react`         |

> **Note on Base UI composition:** `@bonyad/ui` uses Base UI, not Radix. Compose triggers and links with the `render` prop instead of `asChild` (e.g. `<DialogTrigger render={<Button variant="outline" />} />`).

---

## First-class Persian & admin additions

Components shadcn/ui doesn't ship live right alongside the base primitives and follow the exact same conventions:

| Import                         | What it provides                                                                                                                                   | Value type                    |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `@bonyad/ui/jalali-calendar`   | shadcn `Calendar` in the Jalali calendar (Persian month/weekday names, Persian digits, Saturday-first, RTL)                                        | `Date` (DayPicker)            |
| `@bonyad/ui/date-picker`       | Popover + Button + calendar (Jalali in RTL, Gregorian in LTR) returning timezone-safe ISO strings                                                  | ISO `"yyyy-MM-dd"` \| `null`  |
| `@bonyad/ui/date-range-picker` | Two-month date range selector (Jalali in RTL, Gregorian in LTR)                                                                                    | `{ from, to? }` ISO \| `null` |
| `@bonyad/ui/number-input`      | `Input` powered by [raqam](https://github.com/47vigen/raqam): accepts Persian, Arabic, and Latin digits, `grouping`, `decimal`, `min`/`max`/`step` | `number \| null`              |
| `@bonyad/ui/number-stepper`    | Quantity stepper (`-` / input / `+`) built with raqam inside `InputGroup`: stops at `min`/`max`, direction-aware digits and button labels          | `number \| null`              |
| `@bonyad/ui/money-input`       | Grouped `NumberInput` inside an `InputGroup` with currency addon (defaults to «تومان»)                                                             | `number \| null`              |
| `@bonyad/ui/password-input`    | `InputGroup` with an accessible show/hide toggle (`aria-pressed`)                                                                                  | `string`                      |
| `@bonyad/ui/file-dropzone`     | Drag-and-drop area + file picker + `Item` preview list                                                                                             | `File[]`                      |
| `@bonyad/ui/bottom-navigation` | Mobile bottom navigation bar (`floating` & `docked`, sliding pill indicator, spring icon lift, `mobileOnly`, and Apple iOS safe-area insets)       | Composable (`render` prop)    |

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

### Persian formatting utilities (`@bonyad/ui/lib/persian`)

Use the same formatting and parsing primitives in your application code:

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

Override tokens right after importing `@bonyad/ui/styles.css`. Each language has its own font stack (`--ui-font-fa` for YekanBakh, `--ui-font-en` for Inter) chosen automatically by `lang`, so English islands inside a Persian page use the English font cleanly:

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

> Override `--ui-font-fa` or `--ui-font-en` instead of `--font-sans` or `--ui-font-sans`. YekanBakh is only downloaded when a font stack actually references it.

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

To prevent divergence and make upstream updates predictable, the 55 base components in `@bonyad/ui` are **never edited by hand**. They are generated by a reproducible pipeline (`pnpm shadcn:sync`, enforced in CI by `pnpm shadcn:check`) that:

1. Generates components from the pinned shadcn CLI (`base-vega`, `rtl`, Tabler icons).
2. Runs one codemod to convert `cva`/`cn` to `tailwind-variants`.
3. Wires bilingual UI strings (Persian for RTL, English for LTR).
4. Applies a minimal, documented set of upstream bug fixes (e.g. Base UI state-function `className`, calendar keyboard navigation ref, and RTL sidebar border alignment).

---

## The Bonyad ecosystem

| Package                                                                  | Role                                                                         |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| **`@bonyad/ui`**                                                         | You are here — shadcn/ui on Base UI, theme, RTL/LTR, and Persian primitives  |
| [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand)         | Admin panel architecture on TanStack Router, Query, Table, and Form          |
| [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp)         | MCP server for bilingual component lookup, examples, and `ui_doctor` linting |
| [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) | MCP server + `ravand` CLI for scaffolding features and structure checks      |
