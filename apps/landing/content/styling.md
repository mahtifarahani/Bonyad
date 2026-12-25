# Styling & Theming

`@bonyad/ui` styles components with Tailwind CSS v4, OKLCH CSS custom properties, and [tailwind-variants](https://www.tailwind-variants.org). Everything ships through a single stylesheet import (`@bonyad/ui/styles.css`) that provides a HeroUI-inspired light and dark palette, a layered surface ladder, script-aware font stacks, tactile press physics, and WCAG AA contrast out of the box.

## How `@bonyad/ui/styles.css` is structured

Importing `@bonyad/ui/styles.css` in your app's entry CSS loads five internal layers in order:

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
```

Inside the package, that entry composes:

1. **`globals.css`** — Imports `tailwindcss`, `tw-animate-css`, and `shadcn/tailwind.css`, declares `@custom-variant dark (&:is(.dark *));`, and maps semantic CSS variables into Tailwind's `@theme inline` tokens.
2. **`fonts.css`** — Registers the bundled `YekanBakh` variable font (`YekanBakh-VF.woff2`, weights `100 900`, `font-display: swap`).
3. **`theme.css`** — The single brand file: defines the light (`:root:not(.dark)`) and dark (`.dark`) OKLCH color palettes, surface ladder, radii, shadows, motion easing, and script-aware font stacks (`--ui-font-fa`, `--ui-font-en`).
4. **`surfaces.css`** — Zero-specificity (`:where(...)`) component polish inside `@layer components`: tactile active scaling, subtle sheen on solid primary buttons, elevated modal shadows, frosted glass popups, springy switch/slider thumbs, and `prefers-reduced-motion` fallbacks.
5. **`cursor.css`** — Restores `cursor: pointer` on enabled interactive elements (`button`, `[role="button"]`, tabs, menu items, checkboxes, radios, switches, comboboxes, `label[for]`, `summary`, `select`), overriding Tailwind v4's `cursor: default` reset on buttons.
6. **`@source '../'`** — Instructs Tailwind CSS v4 to scan `@bonyad/ui`'s compiled component classes automatically.

Because every rule in `surfaces.css` uses `:where(...)` inside `@layer components`, any Tailwind utility class you pass via `className` (`@layer utilities`) overrides it cleanly without specificity battles.

## Semantic color tokens

Use semantic Tailwind classes (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`) instead of hard-coded hex values, `oklch(...)` literals, or raw Tailwind palette colors (`bg-blue-500`, `text-emerald-600`).

### Palette & surface ladder

Bonyad uses a deliberate elevation ladder so surfaces separate cleanly in both light and dark modes:

- **Light mode:** subtle cool canvas (`--background`) → pure white cards, inputs, and popovers (`--card`, `--field-surface`, `--popover`) with hairline borders and soft multi-layer shadows.
- **Dark mode:** deep canvas (`--background`) → lifted cards (`--card`) → elevated popovers (`--popover`), each with subtle hairline borders and a `1px` inset top highlight.

| Token                    | Utility example             | Light (`:root:not(.dark)`) | Dark (`.dark`)           | Role                                         |
| ------------------------ | --------------------------- | -------------------------- | ------------------------ | -------------------------------------------- |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`   | `oklch(0.125 0.006 260)` | Page canvas                                  |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Default body text                            |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`             | `oklch(0.165 0.007 260)` | Cards and raised panels                      |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Text inside cards                            |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`             | `oklch(0.2 0.008 260)`   | Dialogs, menus, popovers                     |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Text inside overlays                         |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`   | `oklch(0.66 0.18 256)`   | Electric blue brand accent                   |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`             | `oklch(0.125 0.006 260)` | Text on primary surfaces                     |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`   | `oklch(0.24 0.009 260)`  | Soft neutral surface (`variant="secondary"`) |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Text on secondary surfaces                   |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`   | `oklch(0.215 0.008 260)` | Subtle fills and bands                       |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`     | `oklch(0.71 0.01 260)`   | Secondary/helper copy (AA contrast)          |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`   | `oklch(0.25 0.01 260)`   | Hover and active item backgrounds            |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Text on accent fills                         |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`    | `oklch(0.72 0.17 22)`    | Errors and destructive actions (AA contrast) |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`     | `oklch(0.77 0.18 152)`   | Done, approved                               |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`     | `oklch(0.82 0.155 75)`   | Needs attention                              |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`    | `oklch(0.77 0.125 235)`  | In progress, neutral news                    |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`   | `oklch(1 0 0 / 8%)`      | Hairline dividers and card rings             |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`    | `oklch(1 0 0 / 12%)`     | Input borders                                |
| `--ring`                 | `ring-ring`                 | `var(--primary)`           | `var(--primary)`         | Focus rings                                  |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`   | `oklch(0.14 0.007 260)`  | Sidebar background                           |

In addition to standard shadcn tokens, `theme.css` defines control and interaction tokens used internally by components:

- `--primary-hover` — Darker/lighter hover fill for solid primary buttons
- `--field-surface` — Field background (`oklch(1 0 0)` in light, `oklch(1 0 0 / 3.5%)` in dark)
- `--input-hover` — Hover border color on inputs and outline buttons
- `--control-border-strong` — 3:1+ contrast border for checkboxes and radios
- `--control-track` — Unchecked track background for switches and sliders
- `--overlay-scrim` — Modal/drawer backdrop scrim (`oklch(0.2 0.015 260 / 24%)` light, `oklch(0 0 0 / 55%)` dark)

### Status colors

`--success` (done, approved), `--warning` (needs attention), `--info` (in progress) and `--destructive` (error, delete) carry a meaning, never decoration. Each passes AA contrast in both themes. A brighter `-soft` shade of each (`bg-success-soft/16`) tints badges and alerts; use it with an opacity, never as text. [`Button`](/docs/ui/button), [`Badge`](/docs/ui/badge) and [`Alert`](/docs/ui/alert) take them as `color`, separate from the shape in `variant` (`default` solid, `secondary` soft, `outline`, `ghost`, `link`), so the two combine. Map domain states to a `color`:

```tsx
import { Badge } from '@bonyad/ui/badge'

type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'

const STATUS_COLORS: Record<
  OrderStatus,
  'warning' | 'success' | 'info' | 'destructive'
> = {
  pending: 'warning',
  paid: 'success',
  shipped: 'info',
  cancelled: 'destructive',
}

export function OrderStatusBadge({
  status,
  label,
}: {
  status: OrderStatus
  label: string
}) {
  return (
    <Badge variant="secondary" color={STATUS_COLORS[status]}>
      {label}
    </Badge>
  )
}
```

## Re-branding an app

To apply your own brand color or border radius, override CSS custom properties **after** `@import '@bonyad/ui/styles.css';`.

Notice that `theme.css` puts light-mode color tokens inside `:root:not(.dark)` rather than plain `:root`. Because `:root:not(.dark)` has higher specificity than `.dark`, override light-mode colors inside `:root:not(.dark)` (and dark-mode colors inside `.dark`) so your light overrides never accidentally clobber dark mode:

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';

:root {
  --radius: 0.625rem;
}

:root:not(.dark) {
  --primary: oklch(0.52 0.19 155);
  --primary-hover: oklch(0.47 0.185 155);
  --primary-foreground: oklch(1 0 0);
  --secondary: oklch(0.94 0.03 155);
  --secondary-foreground: oklch(0.3 0.06 155);
}

.dark {
  --primary: oklch(0.7 0.16 155);
  --primary-hover: oklch(0.75 0.15 155);
  --primary-foreground: oklch(0.14 0.01 155);
  --secondary: oklch(0.3 0.03 155);
  --secondary-foreground: oklch(0.95 0.02 155);
}
```

`--success`, `--warning`, `--info` and `--destructive` are overridden the same way. In light mode, override the matching `-soft` shade too (`--success-soft`: the same hue, brighter).

When re-branding, keep values in `oklch(...)` and verify WCAG AA contrast (at least `4.5:1` for text on `--primary` and for `--primary` links on `--background` and `--card`). See [Accessibility](/docs/accessibility) for the exact contrast targets.

## Dark mode

Dark mode is driven by the `.dark` class on `<html>` (`@custom-variant dark (&:is(.dark *));`). Toggle it with `document.documentElement.classList.toggle('dark', isDark)` or integrate it with `next-themes` (which [`Toaster`](/docs/ui/sonner) also reads):

```tsx
import { useEffect, useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { IconMoon, IconSun } from '@tabler/icons-react'

export function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Dark mode"
      aria-pressed={dark}
      onClick={() => setDark((d) => !d)}
    >
      {dark ? <IconSun /> : <IconMoon />}
    </Button>
  )
}
```

## Typography & script-aware fonts

Bonyad manages two built-in font stacks on `:root`:

- `--ui-font-fa`: `'YekanBakh', ui-sans-serif, system-ui, ...` (YekanBakh is bundled inside `@bonyad/ui` and downloads only when used)
- `--ui-font-en`: `'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif` (load Inter yourself if you want it instead of the system UI font)

The active stack (`--ui-font-sans`) switches automatically based on the element's **`lang` attribute** by script (`:lang(fa, ar, ur, ckb, ps, sd, ug)` gets `--ui-font-fa`; every other `[lang]` gets `--ui-font-en`), **not** its `dir` attribute. That design choice is intentional:

- A `<span lang="en">API Key</span>` island inside a Persian or Arabic page automatically renders in `--ui-font-en`.
- An `<Input dir="ltr" />` phone number or OTP field inside a `<html lang="fa">` page keeps the Arabic-script font instead of jarring font fallback.

To swap one of those two stacks for your app, load your font file and override `--ui-font-fa` or `--ui-font-en` on `:root`. For a third script (such as Japanese), target `:lang(...)` directly:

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

:lang(ja) {
  --ui-font-sans: 'Noto Sans JP', ui-sans-serif, system-ui, sans-serif;
}
```

Do **not** override `--font-sans` or `--ui-font-sans` on `:root` directly: `--font-sans` is inlined by Tailwind's `@theme inline`, and `--ui-font-sans` is reassigned per `:lang(...)` rule.

The type scale follows `lang` by script too. Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) get a 13px `text-xs`, taller lines (`text-sm` is 14/22px instead of 14/20px) and no letter-spacing, because spacing breaks joined letters; every other language keeps Tailwind's defaults. The same `text-sm`, `leading-snug` and `tracking-tight` classes work across all languages. To change a size, set its token on `:root`, for example `--text-sm`.

## Radii, shadows, and tactile motion

`theme.css` maps semantic radius, shadow, and transition tokens directly into Tailwind utilities:

- **Radii:** `--radius` (`0.875rem`), `--radius-sm` (`0.5rem`), `--radius-md` (`0.625rem`), `--radius-lg` (`0.875rem`), `--radius-xl` (`1rem`), `--radius-2xl` (`1.25rem`), and `--field-radius` (`var(--radius-md)`).
- **Shadows:**
  - `shadow-xs` → `--shadow-field` (inputs, outline buttons)
  - `shadow-sm` → `--shadow-surface` (cards and panels)
  - `shadow-md` → `--shadow-overlay` (popovers, menus, tooltips)
  - `shadow-lg` → `--shadow-overlay-lg` (dialogs, alert dialogs, drawers)
  - `--shadow-primary` — soft colored elevation with a top inner highlight on primary buttons
- **Motion:**
  - `--ease-smooth`: `cubic-bezier(0.22, 1, 0.36, 1)` (default Tailwind transition timing, `180ms`)
  - `--ease-spring`: `cubic-bezier(0.34, 1.36, 0.64, 1)` (switch and slider thumbs)
  - `--ui-press-scale`: `0.97` (subtle tactile press scale on buttons, toggles, and pagination links)

Floating popups (`PopoverContent`, `SelectContent`, `DropdownMenuContent`, `ComboboxContent`, `HoverCardContent`, and menu sub-contents) automatically receive a subtle frosted-glass backdrop (`backdrop-filter: blur(18px) saturate(160%)`) when supported, while keeping `--popover` opaque so text contrast stays predictable. All tactile scaling and spring transitions automatically disable under `@media (prefers-reduced-motion: reduce)`.

## Writing component styles with `tailwind-variants`

Use `cn` and `tv` from `tailwind-variants` instead of `class-variance-authority`, `clsx`, `tailwind-merge`, or a local `@/lib/utils` helper:

```tsx
import { cn, tv, type VariantProps } from 'tailwind-variants'

const statCard = tv({
  base: 'flex flex-col gap-1 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm',
  variants: {
    emphasis: {
      default: '',
      highlighted: 'border-primary/30 bg-primary/5',
    },
  },
  defaultVariants: {
    emphasis: 'default',
  },
})

type StatCardProps = React.ComponentProps<'div'> & VariantProps<typeof statCard>

export function StatCard({ emphasis, className, ...props }: StatCardProps) {
  return <div className={cn(statCard({ emphasis }), className)} {...props} />
}
```

[`Button`](/docs/ui/button) and [`Toggle`](/docs/ui/toggle) also support Base UI's functional `className={(state) => ...}` signature—Bonyad resolves the function before passing the result into `tv`.

## RTL and LTR layout with logical utilities

Never use physical left/right utilities in layout or component code. Tailwind CSS v4 includes logical utilities that flip automatically between `dir="rtl"` and `dir="ltr"`:

| Avoid (physical)               | Use (logical)                  | Meaning                                |
| ------------------------------ | ------------------------------ | -------------------------------------- |
| `ml-*`, `mr-*`                 | `ms-*`, `me-*`                 | Margin inline-start / inline-end       |
| `pl-*`, `pr-*`                 | `ps-*`, `pe-*`                 | Padding inline-start / inline-end      |
| `left-*`, `right-*`            | `start-*`, `end-*`             | Inset inline-start / inline-end        |
| `border-l`, `border-r`         | `border-s`, `border-e`         | Inline-start / inline-end border       |
| `rounded-l-*`, `rounded-r-*`   | `rounded-s-*`, `rounded-e-*`   | Inline-start / inline-end corner radii |
| `rounded-tl-*`, `rounded-tr-*` | `rounded-ss-*`, `rounded-se-*` | Start-start / start-end corners        |
| `rounded-bl-*`, `rounded-br-*` | `rounded-es-*`, `rounded-ee-*` | End-start / end-end corners            |
| `text-left`, `text-right`      | `text-start`, `text-end`       | Text alignment along reading direction |

### Directional icons and LTR islands

- **Directional icons** (arrows, chevrons indicating "next" or "back"): either rely on Bonyad components that already flip them (such as [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), and [`Pagination`](/docs/ui/pagination)), or add `rtl:rotate-180` on your own directional icon.
- **LTR islands inside RTL pages**: wrap inherently left-to-right data—emails, URLs, phone numbers, tracking codes, and code snippets—in `dir="ltr"`.

```tsx
<div className="flex items-center justify-between border-s-2 border-primary ps-3">
  <span className="text-start text-sm text-muted-foreground">
    Support phone
  </span>
  <span dir="ltr" className="font-mono text-sm">
    +98 21 8877 6655
  </span>
</div>
```

## Next steps

- Deep-dive into `LocaleProvider`, locale-aware inputs, and Persian helpers in [Languages and direction](/docs/persian).
- See how the theme meets WCAG 2.2 AA contrast and motion standards in [Accessibility](/docs/accessibility).
- Explore styled primitives like [Button](/docs/ui/button), [Card](/docs/ui/card), and [Badge](/docs/ui/badge).
