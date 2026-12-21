# @bonyad/ui

[Website](https://bonyad-landing.vercel.app) · [GitHub](https://github.com/mahtifarahani/Bonyad)

[shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), unchanged apart from two
things: it uses [tailwind-variants](https://www.tailwind-variants.org) in place of cva and `cn`, and
it carries a HeroUI-inspired theme (electric blue primary, soft neutral secondary surface, YekanBakh) with bilingual RTL & LTR support.

If you know shadcn, you know this package. Take any example from the shadcn docs and change one
import:

```diff
- import { Button } from "@/components/ui/button"
+ import { Button } from "@bonyad/ui/button"
```

## Install

```bash
pnpm add @bonyad/ui @tabler/icons-react
pnpm add -D tailwindcss @tailwindcss/vite
```

## Setup

```css
/* src/index.css: the only stylesheet you need (it already includes Tailwind) */
@import '@bonyad/ui/styles.css';
```

```html
<!-- For RTL (Persian / Arabic) -->
<html lang="fa" dir="rtl">
  <!-- Or for LTR (English, etc.) -->
  <html lang="en" dir="ltr">
```

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { TooltipProvider } from '@bonyad/ui/tooltip'

createRoot(root).render(
  <DirectionProvider direction="rtl">
    {' '}
    {/* or "ltr" to match <html> */}
    <TooltipProvider>
      <App />
    </TooltipProvider>
  </DirectionProvider>,
)
```

The stylesheet tells Tailwind to scan this package itself, so apps don't add an `@source` for it.
The YekanBakh font ships inside the package and loads from the same import.

## Imports

| shadcn                                | Bonyad                        |
| ------------------------------------- | ----------------------------- |
| `@/components/ui/<name>`              | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                  | `@bonyad/ui/hooks/use-mobile` |
| `cn` from `@/lib/utils`               | `cn` from `tailwind-variants` |
| `cva` from `class-variance-authority` | `tv` from `tailwind-variants` |

Icons are [Tabler](https://tabler.io/icons): `import { IconPlus } from '@tabler/icons-react'`.

There is one import per component and no root barrel (`@bonyad/ui` alone exports nothing).

## Theme

`styles.css` = shadcn's generated neutral theme (`globals.css`) + `theme.css`. `theme.css` is the
only brand file. It sets:

- `--primary`: electric blue (HeroUI-inspired).
- `--secondary`: soft neutral surface. Only `Button` and `Badge` use it, through
  `variant="secondary"`.
- The font and the radius.
- Two light-mode contrast fixes to shadcn's neutral theme, `--muted-foreground` and
  `--destructive`. Both now pass WCAG AA.

There are no status tokens (success, warning). Use Badge's variants. To re-brand an app, import
`styles.css`, then set the same variables after it.

### Font

Each language has its own font stack, set on `:root`: `--ui-font-fa` (YekanBakh) and
`--ui-font-en` (Inter, which the app loads itself). Elements pick one by their `lang`, so an
English island inside a Persian page gets the English stack. To use another font, load it and
set the stack:

```css
@import '@bonyad/ui/styles.css';

@font-face {
  font-family: 'Vazirmatn';
  src: url('./fonts/Vazirmatn[wght].woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

:root {
  --ui-font-fa: 'Vazirmatn', ui-sans-serif, system-ui, sans-serif;
}
```

Don't override `--font-sans` or `--ui-font-sans`: the first is inlined by Tailwind and the second
is set per language. YekanBakh is only downloaded when a stack uses it.

## How the components are made

`src/components/ui/*`, `src/hooks/*` and `src/styles/globals.css` are **generated, never edited by
hand**. `pnpm shadcn:sync` produces them in five steps:

1. Run the shadcn CLI version pinned in `shadcn.lock.json` (style `base-vega`, `rtl`, Tabler icons)
   in a temporary project.
2. Apply one codemod:
   - `cva("base", {…})` becomes `tv({ base: "base", … })`;
   - `cn` comes from `tailwind-variants`;
   - the preset's Inter font import is dropped.
3. Translate the English text to Persian: `i18n/components.fa.json` for the few strings inside
   the components (screen-reader labels such as «بستن», the mobile sidebar's title), and
   `i18n/examples.fa.json` for the Storybook examples. Component and variant names
   (`Combobox`, `Outline`) stay English. A key is the English text; text without a key stays
   as it is. `node scripts/i18n.mjs <files>` lists text that has no key yet.
4. Apply `patches/*.patch`. Each patch says why it exists, and the goal is zero patches. Today:
   - `button` and `toggle`: resolve a state-function `className` before `tv` (Base UI allows one);
   - `calendar`: pass `ref={ref}` to `CalendarDayButton`'s Button. Without it, shadcn's base-*
     calendars lose keyboard navigation (upstream bug).
   - `sidebar`: shadcn's RTL output makes the border and the offcanvas rail logical while the
     sidebar is placed physically, so in RTL both sat on the screen's outer edge. They are
     physical again, and `side` defaults to the inline start (right in RTL).
5. Generate Storybook's examples and stories from shadcn's official `<name>-example` files.

`pnpm shadcn:check` runs the same steps and fails if the repo differs. CI runs it. To update shadcn
or add a component:

1. Edit `shadcn.lock.json`.
2. Run `pnpm shadcn:sync`.
3. Read the diff.
4. Run the Storybook tests.

## Persian additions

What shadcn doesn't have lives in `src/components/bonyad/`. These components are written in shadcn's
style and built only from the raw components. They're imported the same way: `@bonyad/ui/<name>`.

| Import                         | What it is                                                                                                                             | Value                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `@bonyad/ui/jalali-calendar`   | shadcn `Calendar` in the Jalali calendar (Persian names and digits, Saturday first, RTL)                                               | `Date`, as in DayPicker       |
| `@bonyad/ui/date-picker`       | Popover + Button + `JalaliCalendar` (shadcn's date-picker recipe)                                                                      | ISO `"yyyy-MM-dd"` \| `null`  |
| `@bonyad/ui/date-range-picker` | The same in range mode, two months                                                                                                     | `{ from, to? }` ISO \| `null` |
| `@bonyad/ui/number-input`      | `Input` on [raqam](https://github.com/47vigen/raqam): Persian/Arabic/Latin digits, `grouping`, `decimal`, `min`/`max`/`step`, `locale` | `number \| null`              |
| `@bonyad/ui/money-input`       | `NumberInput` in an `InputGroup` with a unit addon («تومان»), always grouped                                                           | `number \| null`              |
| `@bonyad/ui/password-input`    | `InputGroup` with a show/hide toggle (`aria-pressed`)                                                                                  | `string`, like `Input`        |
| `@bonyad/ui/file-dropzone`     | `Empty` drop area + `Item` list; drop or pick with the button                                                                          | `File[]`                      |

All of them:

- take `value` / `defaultValue` / `onValueChange` (`PasswordInput` uses the usual `value` /
  `onChange`);
- pass the remaining props to their focusable element, so `id` (for `FieldLabel htmlFor`),
  `aria-invalid`, `onBlur` and `disabled` work as they do on shadcn inputs;
- keep validation in the form schema (size, type, range), not in the component.

```tsx
<Field data-invalid={invalid}>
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

`@bonyad/ui/lib/persian` holds the formatting the components use, for app code too:

| Function                                 | Example                                                         |
| ---------------------------------------- | --------------------------------------------------------------- |
| `toLatinDigits`, `toPersianDigits`       | `toLatinDigits('۰۹۱۲')` → `'0912'`                              |
| `formatNumber`, `formatMoney`            | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`                    |
| `formatDate`                             | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`                    |
| `parseJalaliDate`                        | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (or `null` if invalid) |
| `formatRelative`                         | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`                |
| `toISODate`, `parseISODate`, `isISODate` | local `yyyy-MM-dd` ↔ `Date`, no time-zone shift                 |

## Need to change a component in one app?

1. Copy it into the app with `npx shadcn@latest add <name>`, using `configs/components.json`
   (base-vega, rtl, tabler).
2. Edit your copy.

The CLI writes cva + `cn` there. That's fine in app code, or you can swap them for `tv` the same way
this package does.

## Presets

`@bonyad/ui/configs/*` contains `tsconfig.react.json`, `components.json`, `oxlintrc.json`,
`oxfmtrc.json`, `commitlint.config.mjs` and `lint-staged.json`.
