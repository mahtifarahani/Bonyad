---
name: ui-setup
description: >-
  Set up @bonyad/ui in a Vite + React app: packages, the one stylesheet import,
  direction (html dir="rtl" or "ltr", matching DirectionProvider), TooltipProvider and Toaster. Use
  when starting an app, when styles or the font don't load, or when direction is misconfigured.
metadata:
  type: core
  library: '@bonyad/ui'
  library_version: '0.x'
sources:
  - bonyad:packages/ui/README.md
  - bonyad:apps/demo/src/main.tsx
---

# @bonyad/ui setup

## 1. Install

```bash
pnpm add @bonyad/ui @tabler/icons-react
pnpm add -D tailwindcss @tailwindcss/vite
```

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

## 3. Direction (RTL or LTR) and providers

Both RTL and LTR are supported. Keep `<html dir>` and `DirectionProvider`'s `direction` matching:

```html
<!-- RTL -->
<html lang="fa" dir="rtl">
  <!-- LTR -->
  <html lang="en" dir="ltr">
```

```tsx
import { DirectionProvider } from '@bonyad/ui/direction'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'

createRoot(document.getElementById('root')!).render(
  <DirectionProvider direction="rtl">
    {' '}
    {/* or "ltr" */}
    <TooltipProvider>
      <App />
      <Toaster />
    </TooltipProvider>
  </DirectionProvider>,
)
```

A Ravand panel uses `RavandProvider` from `@bonyad/ravand/app` instead: it renders all three.

## Check it

`ui_doctor` (from `@bonyad/ui-mcp`) checks an app folder for every step above.

## Common mistakes

- `import '@bonyad/ui'`: there is no root entry. Import `@bonyad/ui/<name>`.
- Importing `tailwindcss` twice: utilities are generated twice and the theme order breaks.
- Missing or mismatched `dir` on `<html>` vs `DirectionProvider`: portals (menus, dialogs) open on the wrong side.
- `lucide-react` icons: use `@tabler/icons-react`.
