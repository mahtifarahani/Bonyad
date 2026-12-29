---
name: ui-theme
description: >-
  The @bonyad/ui theme: HeroUI-inspired tokens with electric blue primary and soft neutral
  secondary surface, YekanBakh, dark mode with the .dark class, RTL/LTR support, and how to
  re-brand an app by overriding CSS variables. Use when changing colours, fonts, radius or dark
  mode.
metadata:
  type: core
  library: '@bonyad/ui'
  library_version: '1.x'
requires:
  - ui-setup
sources:
  - bonyad:packages/ui/src/styles/theme.css
---

# @bonyad/ui theme

`@bonyad/ui/styles.css` combines shadcn's neutral theme with `theme.css` (`--primary` electric blue, `--secondary` soft neutral surface, plus meaning-only `success`, `warning`, `info`, `destructive`). Full token list: `node_modules/@bonyad/ui/dist/docs/theme.md` and `theme-tokens.md`. Dark mode uses `.dark` on `<html>`.

## Re-brand one app

Override variables after the import, keeping oklch and WCAG AA contrast:

```css
@import '@bonyad/ui/styles.css';

:root {
  --radius: 0.5rem;
}
/* Light colours: plain :root loses to theme.css's selector. */
:root:not(.dark) {
  --primary: oklch(0.5 0.15 150);
  --primary-foreground: oklch(1 0 0);
  --secondary: oklch(0.94 0.03 150);
  --secondary-foreground: oklch(0.3 0.06 150);
}
.dark {
  --primary: oklch(0.7 0.17 150);
  --primary-foreground: oklch(0.145 0 0);
  --secondary: oklch(0.3 0.03 150);
  --secondary-foreground: oklch(0.95 0.02 150);
}
```

Keep `secondary` soft (low chroma, like `oklch(0.94 0.03 150)`): it is the surface of every neutral badge and quiet button, so a vivid colour such as yellow makes them all look like warnings. A strong second brand colour belongs in your own token, not here.

Override status tokens (`--success`, `--warning`, `--info`, `--destructive`) the same way, plus their brighter `-soft` shade in light mode (used for badge/alert tints).

## Fonts and text size

Fonts and text scale follow `<html lang>` by script: `--ui-font-fa` (YekanBakh, 13px `text-xs`, taller line-height, no tracking) for Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system, Tailwind defaults) for others. Override `--ui-font-fa` / `--ui-font-en` on `:root`, or `:lang(...)` for other scripts:

```css
@import '@bonyad/ui/styles.css';
:root {
  --ui-font-fa: 'Vazirmatn', ui-sans-serif, system-ui, sans-serif;
}
```

Write plain `text-sm`, `leading-snug`, `tracking-tight` across all languages; use `tabular-nums` in number columns only.

## Use tokens, not palette colours

| Want             | Class                                                    |
| ---------------- | -------------------------------------------------------- |
| brand action     | `bg-primary text-primary-foreground`                     |
| quiet text       | `text-muted-foreground`                                  |
| error, delete    | `text-destructive`, `variant="destructive"`              |
| done, approved   | `text-success`, `color="success"`                        |
| needs attention  | `text-warning`, `color="warning"`                        |
| in progress, new | `text-info`, `color="info"`                              |
| borders / cards  | `border-border`, `border-input`, `bg-card`, `bg-popover` |

Never use hex values, `bg-[…]`, or Tailwind palette colours (`bg-green-500`).
