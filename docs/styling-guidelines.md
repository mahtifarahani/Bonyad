# Styling guidelines

## Theme

- `src/styles/globals.css` is shadcn's generated neutral theme. Don't edit it.
- `src/styles/theme.css` is the only brand file (HeroUI-inspired palette):
  - `--primary`: electric blue;
  - `--secondary`: soft neutral surface. Only `Button` and `Badge` use it, as
    `variant="secondary"`;
  - the fonts, one stack per language: `--ui-font-fa` (YekanBakh) and `--ui-font-en` (Inter).
    An app changes a font by setting these on `:root`, never `--font-sans` or `--ui-font-sans`;
  - the radius;
  - two light-mode contrast fixes, `--muted-foreground` and `--destructive`, which make them
    pass WCAG AA.
- `--success` (green: done, approved), `--warning` (orange: needs attention), `--info` (sky blue: in
  progress, neutral news) and `--destructive` (red: error, delete) carry a meaning, never
  decoration. Never show a status by colour alone. What each is
  for lives in `COLOUR_USES` (`tooling/knowledge/ui.mjs`), which the MCP serves with the hex.
- Each status colour has a brighter `-soft` shade (`--success-soft`) for tints and their borders,
  because a tint of the dark text colour looks grey. Use it with an opacity (`bg-success-soft/16
  text-success`), never as text. In dark mode it is the colour itself.
- **Shape and colour are apart.** `variant` is shadcn's and means the shape; `color` (`primary`,
  `secondary`, `success`, `warning`, `info`, `destructive`) is Bonyad's, on `Button`, `Badge` and
  `Alert` (`patches/craft-tones.patch`). A colour is a `tone-*` utility of `theme.css` that sets
  `--tone`, `--tone-foreground`, `--tone-soft` and `--tone-text`; variants read only those, so a new colour or a
  re-brand is a token change, never a component change.
- Dark mode is the `.dark` class. Light-only fixes go under `:root:not(.dark)`, because
  `:root` and `.dark` have the same specificity.

## Classes

- **Tailwind 4 and the theme's tokens:** `bg-primary`, `text-muted-foreground`, `border-input`.
  No raw colours in components. An app may use Tailwind's palette for its own one-offs.
- **Variants:** `tv()` from `tailwind-variants`; merge classes with its `cn()`. Never use cva,
  clsx or a local `cn`.
- **Bilingual (RTL & LTR):**
  - use logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-s`,
    `rounded-e-*`, `text-start`;
  - a directional icon either comes from a component that already flips it (shadcn uses
    `rtl:rotate-180`), or is picked for its meaning: "next" points to the inline end, so
    `IconArrowRight` needs `className="rtl:rotate-180"`;
  - left-to-right text (codes, phone numbers, emails) goes in `dir="ltr"` (Ravand's `LtrCell`).
- **Numbers and dates on screen** are Persian: `formatNumber`, `formatMoney` and `formatDate`
  from `@bonyad/ui/lib/persian`. Values stay machine-friendly.

## Typography

`theme.css` sets the type scale per language, on the names Tailwind's utilities read, so write
`text-sm` or `leading-snug` and never a Persian variant of it. English keeps Tailwind's scale.

| Role in a panel                | Class                   | Persian | English |
| ------------------------------ | ----------------------- | ------- | ------- |
| page title                     | `text-2xl font-bold`    | 24 / 36 | 24 / 32 |
| page title on a phone          | `text-xl font-bold`     | 20 / 32 | 20 / 28 |
| headline number                | `text-2xl font-bold`    | 24 / 36 | 24 / 32 |
| dialog title                   | `text-lg font-semibold` | 18 / 27 | 18 / 25 |
| card title                     | `CardTitle` (15px)      | 15 / 23 | 15 / 21 |
| body, fields, cells, menus     | `text-sm`               | 14 / 22 | 14 / 20 |
| column heads, badges, captions | `text-xs`               | 13 / 20 | 12 / 16 |

- **Small text:** Persian starts at 13px. Only a count or a tag inside a fixed-size control goes
  down to 11px.
- **No letter-spacing in Persian:** it breaks or crushes the joins. `tracking-*` is 0 there, so
  `tracking-tight` on a title is safe in both languages; don't write `tracking-[…]`.
- **Line height:** use the utility's own or `leading-*`. `leading-none` and `leading-[…]` are the
  same in both languages, so they cut Persian descenders in text that wraps or truncates.
- **`tabular-nums`** is for numbers that line up in a column or change in place (`MoneyCell`,
  `NumberCell`, a slider's value). It works on Latin digits only: YekanBakh's tabular digits are up
  to twice as wide as its normal ones and tear a number apart, so `theme.css` turns it off in
  `:lang(fa)`.
- **Font smoothing:** `surfaces.css` sets `antialiased` in dark mode and in English only. On macOS it
  makes dark YekanBakh on a light page thin and grey, so an app must not add it to `html` or `body`.
- **Percent** goes through `formatNumber(rate, { style: 'percent' })`, which writes `٪` in Persian.
- **Vertical centring** is in YekanBakh's `@font-face` (`ascent-override`), not in components.
  Never nudge Persian text with padding. An app's own font needs its own overrides if it sits high.

## Consumer setup

```css
@import '@bonyad/ui/styles.css'; /* includes Tailwind; it scans the package by itself */
@import '@bonyad/ravand/styles.css'; /* only when using Ravand */
```
