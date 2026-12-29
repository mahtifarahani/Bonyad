# Styling guidelines

## Theme

- `src/styles/globals.css` is shadcn's generated neutral theme, and `src/styles/shadcn.css` a copy of
  its `shadcn/tailwind.css`. Don't edit them.
- `src/styles/theme.css` is the only brand file (HeroUI-inspired palette):
  - `--primary`: electric blue;
  - `--secondary`: soft neutral surface. Only `Button` and `Badge` use it, as
    `variant="secondary"`;
  - the fonts, chosen by script from `lang`: `--ui-font-fa` (YekanBakh) for Arabic-script
    languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system) for
    every other language. An app swaps them on `:root`, or targets another script with
    `:lang(ja) { --ui-font-sans: … }`;
  - the radius;
  - two light-mode contrast fixes, `--muted-foreground` and `--destructive`, which make them
    pass WCAG AA.
- `--success` (green: done, approved), `--warning` (orange: needs attention), `--info` (sky blue: in
  progress, neutral news) and `--destructive` (red: error, delete) carry a meaning, never
  decoration. Never show a status by colour alone. What each is
  for lives in `COLOUR_USES` (`tooling/knowledge/ui.mjs`), which the MCP serves with the hex.
- Each status colour has a brighter `-soft` shade (`--success-soft`) for tints and their borders,
  because a tint of the dark text colour looks grey. Use it with an opacity (`bg-success-soft/16
  text-success`), never as text. In dark mode it is the colour itself. A tint that can sit on a grey,
  selected or tinted surface is `bg-tint-success-soft/16`: it is mixed with the card's colour, so nothing
  behind it darkens it below 4.5:1. The Badge story "On Every Surface" checks every colour.
- **Shape and colour are apart.** `variant` is shadcn's and means the shape; `color` (`primary`,
  `secondary`, `success`, `warning`, `info`, `destructive`) is Bonyad's, on `Button`, `Badge` and
  `Alert` (`patches/badge.patch`, `button.patch`, `alert.patch`). A colour is a `tone-*` utility of `theme.css` that sets
  `--tone`, `--tone-foreground`, `--tone-soft` and `--tone-text`; variants read only those, so a new colour or a
  re-brand is a token change, never a component change.
- Dark mode is the `.dark` class. Light-only fixes go under `:root:not(.dark)`, because
  `:root` and `.dark` have the same specificity.

## Classes

- **Tailwind 4 and the theme's tokens:** `bg-primary`, `text-muted-foreground`, `border-input`.
  No raw colours in components. An app may use Tailwind's palette for its own one-offs.
- **Variants:** `tv()` from `tailwind-variants`; merge classes with its `cn()`. Never use cva,
  clsx or a local `cn`.
- **Direction (RTL & LTR):**
  - `rtl:` and `ltr:` follow the nearest `dir` (`styles/direction.css`), so a left-to-right part of
    a right-to-left page is laid out in its own direction. On an element with its own `dir="ltr"`,
    `rtl:` doesn't apply; use `useDirection()` for the direction around it;
  - use logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-s`,
    `rounded-e-*`, `text-start`;
  - a directional icon either comes from a component that already flips it (shadcn uses
    `rtl:rotate-180`), or is picked for its meaning: "next" points to the inline end, so
    `IconArrowRight` needs `className="rtl:rotate-180"`;
  - left-to-right text (codes, phone numbers, emails) goes in `dir="ltr"` (Ravand's `LtrCell`).
- **Numbers and dates on screen** follow the active locale: use `useLocale()` from
  `@bonyad/ui/locale` (or `createFormatters` from `@bonyad/ui/lib/locale`; `@bonyad/ui/lib/persian`
  for Persian-only apps). Values stay machine-friendly.

## Typography

`theme.css` sets the type scale by script from `lang`, on the names Tailwind's utilities read, so
write `text-sm` or `leading-snug` and never a language-specific variant of it. Arabic-script
languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) get a 13px `text-xs`, taller lines and no
letter-spacing; every other language keeps Tailwind's scale.

| Role in a panel                | Class                   | Arabic script | Other scripts |
| ------------------------------ | ----------------------- | ------------- | ------------- |
| page title                     | `text-2xl font-bold`    | 24 / 36       | 24 / 32       |
| page title on a phone          | `text-xl font-bold`     | 20 / 32       | 20 / 28       |
| headline number                | `text-2xl font-bold`    | 24 / 36       | 24 / 32       |
| dialog title                   | `text-lg font-semibold` | 18 / 27       | 18 / 25       |
| card title                     | `CardTitle` (15px)      | 15 / 23       | 15 / 21       |
| body, fields, cells, menus     | `text-sm`               | 14 / 22       | 14 / 20       |
| column heads, badges, captions | `text-xs`               | 13 / 20       | 12 / 16       |

- **Small text:** Arabic-script languages start at 13px. Only a count or a tag inside a fixed-size
  control goes down to 11px.
- **No letter-spacing in Arabic script:** it breaks or crushes the joins. `tracking-*` is 0 there,
  so `tracking-tight` on a title is safe across all languages; don't write `tracking-[…]`.
- **Line height:** use the utility's own or `leading-*`. `leading-none` and `leading-[…]` do not
  scale by script, so they can clip descenders in Arabic-script text that wraps or truncates.
- **`tabular-nums`** is for numbers that line up in a column or change in place (`MoneyCell`,
  `NumberCell`, a slider's value). YekanBakh's tabular digits are up to twice as wide as its normal
  ones and tear a number apart, so `theme.css` turns it off for
  `:lang(fa, ar, ur, ckb, ps, sd, ug)`.
- **Font smoothing:** `surfaces.css` sets `antialiased` in dark mode and outside Arabic-script
  languages (`:not(:lang(fa, ar, ur, ckb, ps, sd, ug))`). On macOS it makes dark YekanBakh on a
  light page thin and grey, so an app must not add it to `html` or `body`.
- **Percent** goes through `formatNumber(rate, { style: 'percent' })`, which writes the locale's
  percent sign (`%`, `٪` in Persian).
- **Vertical centring** is in YekanBakh's `@font-face` (`ascent-override`), not in components.
  Never nudge text with padding. An app's own font needs its own overrides if it sits high.

## Consumer setup

```css
@import '@bonyad/ui/styles.css'; /* includes Tailwind; it scans the package by itself */
@import '@bonyad/ravand/styles.css'; /* only when using Ravand */
```
