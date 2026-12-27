---
name: ui-setup
description: >-
  Set up @bonyad/ui in a Vite + React app: packages, the one stylesheet import, direction
  (html dir matching DirectionProvider), language (html lang matching LocaleProvider)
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

Add `tailwindcss()` from `@tailwindcss/vite` next to `react()` in `vite.config.ts`. Optional MCP: `claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp`.

## 2. One stylesheet

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
```

Import `./index.css` from `src/main.tsx` (never import `@bonyad/ui/styles.css` from `.ts`/`.tsx`). It already includes Tailwind, the theme, YekanBakh, and `@source` — don't add another `@import "tailwindcss"`.

## 3. Language, direction, and providers

Direction (`<html dir>` + `DirectionProvider`, layout/arrows) and language (`<html lang>` + `LocaleProvider`, texts/digits/calendar/currency) are separate. Default without providers: `en-US`, LTR.

```html
<html lang="en" dir="ltr">
  <!-- or lang="fa" dir="rtl", lang="de" dir="ltr" -->
```

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Toaster } from '@bonyad/ui/sonner'

createRoot(document.getElementById('root')!).render(
  <DirectionProvider direction="rtl">
    <LocaleProvider locale="fa-IR">
      <App />
      <Toaster />
    </LocaleProvider>
  </DirectionProvider>,
)
```

- **Other languages:** pass `locale`, `currency` (e.g. `locale="de-DE" currency="EUR"`), and `strings` (`Partial<UiStrings>`, missing keys fall back to English).
- **Runtime switching:** derive direction with `localeDirection(locale)` from `@bonyad/ui/lib/locale` and update `document.documentElement.lang` and `.dir`.
- **Overrides:** BCP 47 extensions work (e.g. `fa-IR-u-ca-gregory-nu-latn`). Date pickers show Jalali or Gregorian grids.
- **Ravand panels:** use `RavandProvider` (`@bonyad/ravand/app`) — it mounts `DirectionProvider`, `LocaleProvider` and `Toaster`.

## Check & common mistakes

Run `ui_doctor` (`@bonyad/ui-mcp`) on the app folder. Avoid:

- `import '@bonyad/ui'` (subpaths only: `@bonyad/ui/<name>`).
- Importing `tailwindcss` twice (breaks theme cascade).
- Mismatched `<html dir>` vs `DirectionProvider` (portals open on the wrong side).
- Expecting `direction="rtl"` to switch language/digits/calendar (needs `LocaleProvider`).
- `lucide-react` (use `@tabler/icons-react`).
