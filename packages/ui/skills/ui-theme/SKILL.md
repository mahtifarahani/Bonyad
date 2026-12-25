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
  library_version: '0.x'
requires:
  - ui-setup
sources:
  - bonyad:packages/ui/src/styles/theme.css
---

# @bonyad/ui theme

`@bonyad/ui/styles.css` = shadcn's generated neutral theme + `theme.css` (the only brand file).
The tokens are listed in `node_modules/@bonyad/ui/dist/docs/theme.md`, with every value in
`theme-tokens.md`.

- `--primary`: electric blue (HeroUI-inspired). `--secondary`: soft neutral surface (used through `variant="secondary"`).
- Works identically in both RTL and LTR layouts using logical CSS utilities.
- Everything else is shadcn's neutral theme (two light-mode contrast fixes: `--muted-foreground`,
  `--destructive`).
- Dark mode: add the `dark` class to `<html>`.
- Status colours, by meaning only: `success`, `warning`, `info`, `destructive`. `theme.md` says what
  each is for, with its hex.

## Re-brand one app

Override variables after the import; keep oklch and keep the foreground pairs readable (WCAG AA).

```css
@import '@bonyad/ui/styles.css';

:root {
  --radius: 0.5rem;
}
/* Light colours: a plain :root loses to theme.css's selector. */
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

`--success`, `--warning`, `--info` and `--destructive` change the same way. In light mode change the
`-soft` shade with them (`--success-soft`: the same hue, brighter): badges and alerts are tinted with it.

## Change the font

Fonts follow `lang` by script: `--ui-font-fa` (YekanBakh) for Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system) for every other language. Load your font, then override `--ui-font-fa` or `--ui-font-en` on `:root`. For another script (such as Japanese), target `:lang(...)` directly:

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

## Text size

The scale follows `lang` by script: Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) get a 13px `text-xs`, taller lines and no letter-spacing; every other language keeps Tailwind's defaults. Write plain `text-sm`, `leading-snug`, `tracking-tight` for all languages. To change a size, set the token on `:root` (`--text-sm`, `--text-sm--line-height`). Use `tabular-nums` in number columns only, not on headline numbers.

## Use tokens, not colours

| Want             | Class                                       |
| ---------------- | ------------------------------------------- |
| brand action     | `bg-primary text-primary-foreground`        |
| quiet text       | `text-muted-foreground`                     |
| error, delete    | `text-destructive`, `variant="destructive"` |
| done, approved   | `text-success`, `color="success"`           |
| needs attention  | `text-warning`, `color="warning"`           |
| in progress, new | `text-info`, `color="info"`                 |
| borders, inputs  | `border-border`, `border-input`             |
| cards / popovers | `bg-card`, `bg-popover`                     |

No hex values, no `bg-[…]` arbitrary colours, no palette colours (`bg-green-500`).
