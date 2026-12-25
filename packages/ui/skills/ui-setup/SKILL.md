---
name: ui-setup
description: >-
  Set up @bonyad/ui in a Vite + React app: packages, the one stylesheet import, direction
  (html dir matching DirectionProvider), language (html lang matching LocaleProvider), TooltipProvider
  and Toaster. Use when starting an app, when styles or fonts don't load, or when locale or direction
  is misconfigured.
metadata:
  type: core
  library: '@bonyad/ui'
  library_version: '1.x'
sources:
  - bonyad:packages/ui/README.md
  - bonyad:apps/demo/src/main.tsx
---

# @bonyad/ui setup

## 1. Install

```bash
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
pnpm add -D tailwindcss @tailwindcss/vite
```

If you write code with an AI assistant, add `@bonyad/ui-mcp` to its MCP config (`claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp`).

`vite.config.ts` adds `tailwindcss()` from `@tailwindcss/vite` next to `react()`.

## 2. One stylesheet

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
```

The app's entry imports this file: `import './index.css'` in `src/main.tsx`. Don't import
`@bonyad/ui/styles.css` from a `.ts`/`.tsx` file.

It already contains `@import "tailwindcss"`, the theme, the YekanBakh font and an `@source` for the
package. Do **not** add another `@import "tailwindcss"` or an `@source` for `@bonyad/ui`.

## 3. Language, direction, and providers

Direction (`<html dir>` + `DirectionProvider`) and language (`<html lang>` + `LocaleProvider`) are separate.
`DirectionProvider` sets layout and arrow keys only; `LocaleProvider` sets texts, digits, calendar, and currency.
Without providers, components default to English (`en-US`), LTR.

```html
<!-- English / LTR -->
<html lang="en" dir="ltr">
  <!-- Persian / RTL -->
  <html lang="fa" dir="rtl">
    <!-- Another language (e.g. German / LTR) -->
    <html lang="de" dir="ltr">
```

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'

createRoot(document.getElementById('root')!).render(
  <DirectionProvider direction="rtl">
    <LocaleProvider locale="fa-IR">
      <TooltipProvider>
        <App />
        <Toaster />
      </TooltipProvider>
    </LocaleProvider>
  </DirectionProvider>,
)
```

- **Other languages:** pass `locale`, `currency` (e.g. `locale="de-DE" currency="EUR"`), and your own `strings` (`Partial<UiStrings>`; missing keys fall back to English).
- **Runtime switching:** derive direction with `localeDirection(locale)` from `@bonyad/ui/lib/locale` and update `document.documentElement.lang` and `.dir`.
- **Override calendar or digits:** use BCP 47 extensions in `locale`, e.g. `fa-IR-u-ca-gregory-nu-latn`. Date pickers show Jalali or Gregorian-month grids (Hijri/Hebrew fall back to Gregorian).
- **Ravand panels:** use `RavandProvider` from `@bonyad/ravand/app` instead — it mounts `DirectionProvider`, `LocaleProvider`, `TooltipProvider`, and `Toaster`.

## Check it

`ui_doctor` (from `@bonyad/ui-mcp`) checks an app folder for every step above.

## Common mistakes

- `import '@bonyad/ui'`: there is no root entry. Import `@bonyad/ui/<name>`.
- Importing `tailwindcss` twice: utilities are generated twice and the theme order breaks.
- Missing or mismatched `dir` on `<html>` vs `DirectionProvider`: portals (menus, dialogs) open on the wrong side.
- Expecting `DirectionProvider direction="rtl"` to switch language, digits, or calendar: wrap with `LocaleProvider locale="fa-IR"`.
- `lucide-react` icons: use `@tabler/icons-react`.
