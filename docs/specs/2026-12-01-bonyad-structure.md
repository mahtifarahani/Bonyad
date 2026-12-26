# Bonyad — Structure and API

- **Date:** 2026-12-01
- **Status:** Approved 2026-12-01. Phases 0–6 are built (§10); the first release waits for the
  first commit. The delivery pilot is off the plan for now (owner, 2026-12-02).
- **Name:** the project was called Ahak until 2026-12-02 and is now **Bonyad**: folder `Bonyad`,
  npm scope `@bonyad`, export condition `bonyad-source`.
- **Replaces:** `ravand/docs/specs/2026-11-30-ravand-v2-structure.md`. Ravand v2's TanStack design
  stays. It now sits on raw shadcn, and it lives in this repo next to the ui package.
- **Research behind it:** `docs/research/2026-11-30/04-external-rnd.md` (external R&D) and a check of
  shadcn 4.23 (Base UI styles, `rtl`, the TanStack Form guide, the data-table recipe).
- **Changed on 2026-12-27:** the components moved from Base UI to UI SDK (`@ui-sdk/react`), whose
  components an agent can read and operate. The sections below describe the UI SDK version.

---

## 0. Owner decisions (2026-12-01)

| Question             | Decision                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What Bonyad is       | **A standalone open-source UI and admin panel foundation for apps in any language, RTL or LTR.** Built from scratch as a clean monorepo with public npm packages.                                                                                                                                                                                                                               |
| Language & direction | **Language and reading direction are separate.** `DirectionProvider` controls layout and arrow keys only; `LocaleProvider` (and `RavandProvider`'s `locale`) controls texts, digits, calendar and currency. Defaults to English (`en-US`), LTR. English and Persian texts are built in; other languages pass their own `strings`, and `Intl` handles digits, separators, months and currencies. |
| What it publishes    | **`@bonyad/ui`**, **`@bonyad/ravand`**, an MCP server for each (**`@bonyad/ui-mcp`**, **`@bonyad/ravand-mcp`**), and the docs. Later packages also go under `@bonyad/*`.                                                                                                                                                                                                                        |
| The UI layer         | `ui` is **raw shadcn on UI SDK**. The shadcn CLI writes the components and nobody edits them. The theme sets only two brand colours: **primary** and **secondary**.                                                                                                                                                                                                                             |
| Class names          | **tailwind-variants only**: `tv` and its `cn`. No cva, no `cn` package, no `lib/utils`. One codemod applies this on top of the CLI output (§3.3).                                                                                                                                                                                                                                               |
| Font                 | **YekanBakh** (shipped inside `@bonyad/ui`) for Arabic-script languages (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`), and **Inter / system** for other languages, selected by `:lang(...)`.                                                                                                                                                                                                      |
| Icons                | **Tabler** (`@tabler/icons-react`, through shadcn's `iconLibrary: "tabler"`).                                                                                                                                                                                                                                                                                                                   |
| Status colours       | `success`, `warning` and `info` tokens next to `destructive`, as a `color` prop apart from `variant` (since 2026-12-22; before that there were none).                                                                                                                                                                                                                                           |
| Docs                 | A deployed hub site with a wiki, a deployed Storybook, guideline docs in the repo, and docs shipped inside each package (README, AGENTS, llms, templates) plus the MCP.                                                                                                                                                                                                                         |
| TanStack vs shadcn   | **TanStack's API, shadcn's names and markup.** Hooks and options are TanStack's. Components, file names and the markup inside them are shadcn's.                                                                                                                                                                                                                                                |
| Kept from Ravand v2  | Thin `routes/` + `modules/<Feature>/`, a filter bar above the table, layouts and dialogs, no auth store, no HTTP client, one subpath per module.                                                                                                                                                                                                                                                |
| Tooling              | pnpm 12, TypeScript 7, oxlint + oxfmt, Turbo, Vite 8, Vitest 5, semantic-release and GitLab CI, which is Ravand's current setup.                                                                                                                                                                                                                                                                |
| Commits              | None, and no pushes, until the owner says so.                                                                                                                                                                                                                                                                                                                                                   |

## 1. Why

1. **Agents already know shadcn and TanStack.** Every model has seen thousands of shadcn files and
   TanStack examples. When our code _is_ shadcn and TanStack, what agents already know is correct
   for us. A custom design system, with token names like `bg-beerus` and props of its own, is the
   thing agents got wrong most often: the research found the problem in every panel.
2. **One repo, one release.** Ravand's fields, cells and layouts are built from ui components. With
   both in one repo, a change to a ui component and the Ravand code that uses it lands in one merge
   request and is tested and released together.
3. **A clean start.** Bonyad doesn't carry legacy tokens, prop names or migration paths. Apps adopt
   Bonyad feature by feature (§10).

## 2. Principles

1. **Raw means raw.** `shadcn add` writes the files in `packages/ui/src/components/ui/`, and nobody
   edits them by hand. On top of the CLI output there is exactly one codemod (cva and `cn` become
   tailwind-variants) and a short list of patches. CI regenerates the files and fails on any
   difference (§3.3). The brand lives only in the theme file.
2. **Nothing is renamed.** An import from shadcn's docs works after a mechanical change:
   `@/components/ui/<name>` → `@bonyad/ui/<name>`, and `cn` / `cva` → `cn` / `tv` from
   `tailwind-variants`. A TanStack example works with Ravand's pre-filled factories (`useAppForm`,
   `useAppTable`) in place of the bare ones.
3. **Add, don't change.** Admin panels in any language need things shadcn doesn't have: a locale
   provider, locale-aware date pickers (Gregorian and Jalali), a money input, a file dropzone. We
   build these as new components in shadcn's style, next to the raw ones, and never edit the raw
   ones to get them.
4. **One recipe per task:** list page, form page, form dialog, detail page, tabbed page and confirm
   action. Each recipe is real code in `apps/demo`, type-checked and tested, and every wiki page,
   skill and MCP answer about it is generated from that code.
5. **Never a dead end.** Every Ravand component accepts the raw TanStack object, and every ui
   component is plain shadcn. Anyone can drop down to either without asking first (§7). Ravand
   makes the common case faster and never blocks the uncommon one.
6. **Declare once.** A route's title, icon and permission live in `staticData`. A list's URL
   contract lives in its search schema. The backend error format lives in one adapter.
7. **Types and checks hold the rules; prose explains them.** In every panel the research looked at,
   rules written only in prose stopped matching the code within weeks.

---

## 3. Repository

```
bonyad/                          root package @bonyad/root (private)
  apps/
    frontend-hub/  @bonyad/frontend-hub  private · deployed docs hub: landing, components, brandbook, configs, wiki
    storybook/     @bonyad/storybook     private · deployed Storybook: every ui component, visual + axe tests
    demo/          @bonyad/demo          private · a full panel on MSW: recipe source + starter template
  packages/
    ui/            @bonyad/ui            published · raw shadcn + Bonyad additions + theme + fonts + configs
    ui-mcp/        @bonyad/ui-mcp        published · MCP server for ui
    ravand/        @bonyad/ravand        published · TanStack panel layer
    ravand-mcp/    @bonyad/ravand-mcp    published · MCP server for Ravand
  docs/            guidelines (§6.3), specs/, research/, decisions/
  AGENTS.md        repo map for agents (CLAUDE.md points here)
  turbo.json  pnpm-workspace.yaml  .oxlintrc.json  .oxfmtrc.json  .gitlab-ci.yml
```

- **Dependencies point one way:** `ravand → ui`; `apps/* → ravand, ui`; each `*-mcp` reads
  build-time data from its own package. `ui` never imports Ravand or TanStack.
- **One version for all four packages.** They are released together, and an app pins `ui` and
  `ravand` to the same version.
- **Registry:** packages under the `@bonyad` scope are published publicly to npm (`registry.npmjs.org`).

### 3.1 `@bonyad/ui`

```
packages/ui/
  components.json            shadcn config (below)
  package.json               exports (§3.2)
  src/
    components/ui/           GENERATED by `pnpm shadcn:sync`; never hand-edited
      button.tsx  dialog.tsx  field.tsx  sidebar.tsx  table.tsx  …
    components/bonyad/         Bonyad additions, written in shadcn style (§3.4)
      locale.tsx  jalali-calendar.tsx  date-picker.tsx  date-range-picker.tsx
      number-input.tsx  number-stepper.tsx  money-input.tsx  password-input.tsx
      file-dropzone.tsx  bottom-navigation.tsx
    hooks/
      use-mobile.ts          GENERATED (shadcn)
    lib/
      locale.ts              locale-driven formatters, localeDirection, ISO dates (§3.5)
      ui-strings.tsx         built-in English & Persian component strings (`UiStrings`)
      persian.ts             Persian-only helpers: digits, numbers, money, words, Jalali (§3.5)
    styles/
      globals.css            GENERATED by `shadcn init`: Tailwind, tw-animate, neutral tokens
      theme.css              THE ONLY BRAND FILE: primary, secondary, font, radius (§3.3)
      fonts.css              YekanBakh @font-face
      index.css              globals.css + fonts.css + theme.css + @source for the package itself
    fonts/                   YekanBakh-VF.woff2
    test/                    tests for the codemod and the patches
  patches/                   fixes applied after generation, each with its reason (§3.3)
  configs/                   consumer presets: tsconfig.react.json, components.json, oxlintrc.json,
                             oxfmtrc.json, commitlint.config.mjs, lint-staged.json
  templates/                 copy-in docs for consumer repos (§6.4)
  scripts/
    sync-shadcn.mjs          CLI → codemod → patches → files; `--check` compares instead
    check-exports.mjs        builds package.json "exports" from the source tree
    fix-dts-aliases.mjs  copy-styles.mjs  build-llms.mjs
  shadcn.lock.json           the shadcn version and the components we ship
```

**`components.json`:**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "ui-sdk-vega",
  "rsc": false,
  "tsx": true,
  "rtl": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "tabler",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- `ui-sdk-vega` is shadcn's classic look, built on UI SDK. Changing to another `ui-sdk-*` style means
  changing this one line and running `pnpm shadcn:sync`.
- What shadcn's UI SDK registry doesn't have comes from `base-vega`, listed in `shadcn.lock.json` as
  `fromBaseUi`: `calendar` and `sonner` (neither imports Base UI) and most of the examples.
- `rtl: true` makes the CLI write logical classes (`ms-`, `ps-`, `start-`), so the components come
  out RTL-correct.
- `iconLibrary: "tabler"` makes the CLI write Tabler icons in place of lucide inside the components.
  `@tabler/icons-react` is a dependency of `@bonyad/ui`.
- The `@/` alias resolves inside the package at build time through Vite and the tsconfig paths.
  `fix-dts-aliases.mjs` rewrites it to relative paths in the `.d.ts` files.
- `components.json` keeps the `utils` alias because the CLI requires it, but the codemod removes
  every use of it, and the package ships no `lib/utils`.

**Components shipped.** This is shadcn's standard set, and every entry is listed in
`shadcn.lock.json`: accordion, alert, alert-dialog, aspect-ratio, avatar, badge, breadcrumb,
button, button-group, calendar, card, carousel, chart, checkbox, collapsible, combobox, command,
context-menu, dialog, direction, drawer, dropdown-menu, empty, field, hover-card, input,
input-group, input-otp, item, kbd, label, menubar, native-select, navigation-menu, pagination,
popover, progress, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton,
slider, sonner, spinner, switch, table, tabs, textarea, toggle, toggle-group, tooltip.

**Not shipped:**

- `form`, which is built on react-hook-form. Ravand uses TanStack Form with `field` instead.
- `toast`, which `sonner` replaces.
- The chat components (`bubble`, `message`, `message-scroller`, `attachment`, `code-block`,
  `marker`, `trace`, `questionnaire`), until a product needs them.

### 3.2 Exports: shadcn's paths, one subpath per file

`check-exports.mjs --write` generates one explicit entry per file, so `package.json` lists every
component by name:

```jsonc
"exports": {
  "./styles.css": { "bonyad-source": "./src/styles/index.css", "default": "./dist/styles/index.css" },
  "./theme.css":  { "bonyad-source": "./src/styles/theme.css", "default": "./dist/styles/theme.css" },
  "./fonts/*":    "./dist/fonts/*",
  "./button":     { "bonyad-source": "./src/components/ui/button.tsx",
                    "types": "./dist/components/ui/button.d.ts", "import": "./dist/components/ui/button.js" },
  // … one entry per file in components/ui and components/bonyad, then ./hooks/<name>, ./lib/<name>
  "./configs/*":  "./configs/*",
  "./package.json": "./package.json"
}
```

Later phases add `./AGENTS.md`, `./llms.txt`, `./llms-full.txt`, `./docs/*`, `./skills/*` and
`./templates/*`. The `bonyad-source` condition lets Storybook and the other apps in the repo use the
source directly, without rebuilding the package.

Components from `ui/` and `bonyad/` share one flat namespace, so consumers don't need to know which
components are raw:

```tsx
import { Button } from '@bonyad/ui/button' // shadcn: @/components/ui/button
import { Field, FieldLabel } from '@bonyad/ui/field' // shadcn: @/components/ui/field
import { DatePicker } from '@bonyad/ui/date-picker' // Bonyad addition
import { LocaleProvider } from '@bonyad/ui/locale' // language, digits, calendar, currency
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { cn, tv } from 'tailwind-variants' // shadcn: cn from @/lib/utils, cva
```

`check-exports.mjs` fails the build in three cases:

- a name is shipped twice;
- `package.json` is out of date;
- a published file is missing from `dist`.

There is no root barrel. One import per file keeps bundles small and gives agents one obvious path.

**Consumer setup.** This is all an app needs. `styles.css` includes Tailwind and its own `@source`,
so the app adds neither:

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
```

```html
<!-- English / LTR (the default without LocaleProvider) -->
<html lang="en" dir="ltr">
  <!-- Persian / RTL (with <DirectionProvider direction="rtl"><LocaleProvider locale="fa-IR">) -->
  <html lang="fa" dir="rtl">
```

### 3.3 Theme: primary, secondary and the font

`globals.css` is the neutral theme that shadcn generates, in OKLCH, for light and dark: background,
foreground, card, popover, muted, accent, destructive, border, input, ring, chart-1…5 and
sidebar-*. `theme.css` overrides the brand, plus two contrast fixes:

| Variable                 | Light                                | Dark                            | Why                                                                  |
| ------------------------ | ------------------------------------ | ------------------------------- | -------------------------------------------------------------------- |
| `--primary`              | `oklch(0.408 0.154 265.72)`          | `oklch(0.62 0.108 266.78)`      | HeroUI-inspired electric blue                                        |
| `--primary-foreground`   | white                                | `oklch(0.145 0 0)` (near black) | contrast 9.3 / 5.4                                                   |
| `--secondary`            | `oklch(0.848 0.172 85.79)`           | `oklch(0.89 0.138 89.36)`       | Soft neutral surface                                                 |
| `--secondary-foreground` | black                                | black                           | contrast 13.1 / 15.1                                                 |
| `--ring`, `--sidebar-*`  | `var(--primary)`                     | `var(--primary)`                | brand focus ring and sidebar                                         |
| `--ui-font-fa`           | YekanBakh                            | YekanBakh                       | Arabic-script font stack (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) |
| `--ui-font-en`           | Inter                                | Inter                           | Default font stack for all other languages                           |
| `--muted-foreground`     | `oklch(0.53 0 0)` (was 0.556)        | shadcn's value                  | AA on `--muted`: 4.34 → 4.84                                         |
| `--destructive`          | `oklch(0.53 0.245 27.3)` (was 0.577) | shadcn's value                  | AA on its 10% tint: 4.0 → 4.55                                       |

The dark primary is lighter than the source colour (`hsl(223 43% 57%)`, L 0.598), so that primary
text on dark cards reaches 4.5:1. The two contrast fixes sit under `:root:not(.dark)`. `:root` and
`.dark` have the same specificity, so a plain `:root` would override the dark theme too.

- **Yellow stays contained.** In base-vega, only `Button variant="secondary"` and
  `Badge variant="secondary"` use `secondary`, so a yellow secondary changes nothing else.
- **Status colours:** `success`, `warning`, `info` and `destructive`, by meaning only. `Button`,
  `Badge` and `Alert` take them as `color`, apart from shadcn's `variant` (the shape), through the
  `tone-*` utilities of `theme.css`. An icon or a dot uses the token (`text-success`).
- **Font:** YekanBakh ships as one variable woff2 (weights 100–900, `font-display: swap`).
  Localized digits come from formatting (`lib/locale` / `lib/persian`), not from a separate font.
  `[lang]` points `--ui-font-sans` (which `--font-sans` inlines) at `--ui-font-en`, and
  `:lang(fa, ar, ur, ckb, ps, sd, ug)` points it at `--ui-font-fa`; the stacks live only on `:root`,
  so an app swaps either font there, or sets `--ui-font-sans` on `:lang(ja)` for another script.
  The type scale follows the same script rule (13px `text-xs`, taller lines, no tracking for Arabic
  script; Tailwind's defaults elsewhere).
- **Re-branding:** an app imports `@bonyad/ui/styles.css` and then overrides the same variables.

**How the raw files are made** (`scripts/sync-shadcn.mjs`):

1. **CLI.** In a temporary Vite project:
   - `shadcn init -b base -p vega --rtl`;
   - `iconLibrary` set to `tabler`;
   - `shadcn add` for every component in `shadcn.lock.json`, plus each one's official
     `<name>-example`.
2. **Codemod.** This is the only transformation of the CLI output:
   - `cva("base", {…})` → `tv({ base: "base", … })`;
   - imports from `class-variance-authority`, `cn` and `@/lib/utils` → `tailwind-variants`;
   - `lib/utils.ts` is dropped;
   - the vega preset's Inter import is removed from `globals.css`.

   The codemod fails loudly on any shape it doesn't know.

3. **Patches.** `patches/*.patch` are applied with `git apply`. Each patch starts with its reason.
   Today there are two (`button`, `toggle`). tailwind-variants types `className` as a string, while
   UI SDK also allows `(state) => string`, so the patches resolve the function first. A
   state-based `className` now works; cva used to drop it silently. The goal is zero patches.
4. **Files.** The results are written to `components/ui/`, `hooks/` and `styles/globals.css`, and
   the examples and one story per component to `apps/storybook`.

- **The drift check.** `pnpm shadcn:check` (a CI job) runs the same steps and fails on any
  difference, including a file that the CLI didn't generate.
- **Updating shadcn** is a deliberate merge request:
  1. Bump the version in the lock file.
  2. Run `pnpm shadcn:sync`.
  3. Read the diff.
  4. Run the a11y and visual tests.

### 3.4 Bonyad additions (`components/bonyad/`)

These components are written the way shadcn writes its own, so they look and behave like the rest:

- one file per component, function components, `data-slot` attributes, `cn()`, and `tv()` for
  variants (both from `tailwind-variants`);
- built only from the package's own `ui/` components and from UI SDK;
- props that follow the raw component they wrap. For example, `DatePicker` takes `value` /
  `onValueChange`, like the UI SDK inputs do;
- language and direction stay separate: components read formatting from `useLocale()` and texts
  from `useUiStrings()`, never from `useDirection()`.

| Component          | Built from                                                                                                                                       | Value                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| `LocaleProvider`   | React context (`@bonyad/ui/locale`) providing `locale`, `currency`, `moneyUnit`, `Intl` formatters, and `UiStrings` (`en-US` default)            | Provider / `useLocale()`      |
| `JalaliCalendar`   | shadcn's own `Calendar`, given the Jalali `dateLib`, `faIR`, Persian digits and RTL from `@daypicker/persian`                                    | `Date` (DayPicker props)      |
| `DatePicker`       | Popover + Button + locale calendar (`JalaliCalendar` for `persian`, Gregorian `Calendar` otherwise; Hijri/Hebrew fall back to Gregorian)         | ISO `"yyyy-MM-dd"` \| `null`  |
| `DateRangePicker`  | the same, in range mode, two months (one on mobile)                                                                                              | `{ from, to? }` ISO \| `null` |
| `NumberInput`      | Input on raqam's `useNumberField` (a `spinbutton`); accepts Persian/Arabic/Latin digits, displays `LocaleProvider` digits, `grouping`, `decimal` | `number \| null`              |
| `NumberStepper`    | InputGroup + raqam stepper (`-` / input / `+`); stops at `min`/`max`, locale-aware digits and button labels                                      | `number \| null`              |
| `MoneyInput`       | InputGroup + the NumberInput hook + currency addon (`currency` symbol, «تومان» in Persian without a currency, or custom `unit`), always grouped  | `number \| null`              |
| `PasswordInput`    | InputGroup + show/hide toggle (`aria-pressed`)                                                                                                   | `string` (like `Input`)       |
| `FileDropzone`     | `Empty` drop area + `Item` list; drop, or pick with the button                                                                                   | `File[]`                      |
| `BottomNavigation` | Mobile navigation bar (`floating` / `docked`, sliding active pill, `mobileOnly`, iOS safe-area insets)                                           | Composable (`render` prop)    |

Notes from building them:

- **The Persian calendar.** react-day-picker 10 moved the Persian calendar into
  `@daypicker/persian`. `JalaliCalendar` doesn't use that package's `DayPicker`. It passes the
  package's `getDateLib` and `faIR` to shadcn's `Calendar`, so the markup, styles and patches stay
  shadcn's. `DatePicker` and `DateRangePicker` select `JalaliCalendar` when `resolveLocale(locale).calendar === 'persian'` and `Calendar` with `Intl` month/weekday labels for Gregorian-month calendars.
- **Date only.** `DatePicker` is date-only. A date-time value waits for a real page that needs it.
- **Starting focus.** Both pickers open with focus on the selected day, or today, through Base
  UI's `initialFocus`, so keyboard users start on the right day.
- **Validation.** Size, type and range checks belong in the form schema, not in the components.

Each addition has a hand-written Storybook story, and the following tests:

- Vitest tests next to the file, for the value contract and the keyboard;
- axe on every story, in light and dark, with no baseline entries;
- `tests/interactions.spec.ts` in real Chromium, for what jsdom can't run: DayPicker's arrow keys
  in RTL, and the caret in a grouped number.

If shadcn later ships a component that does the same job, that component replaces our addition.

### 3.5 `@bonyad/ui/lib/locale` and `@bonyad/ui/lib/persian`

- **`@bonyad/ui/lib/locale`**: plain formatting and locale utilities for any BCP 47 locale:
  `createFormatters(locale, { currency })`, `localeDirection(locale)`, `resolveLocale(locale)`,
  `moneyUnit(locale, currency)`, `toLatinDigits`, `isISODate`, `toISODate`, and `parseISODate`.
  `LocaleProvider` and `useLocale()` wrap `createFormatters` for React components.
- **`@bonyad/ui/lib/persian`**: Persian-only helpers (always `fa-IR`): `toPersianDigits`,
  `formatNumber`, `formatMoney`, `numberToWords`, `formatDate`, `parseJalaliDate`, `formatRelative`,
  plus re-exports of `toLatinDigits` and the ISO date helpers. If an `@bonyad/utils` package is
  created later, they move there and the old paths re-export them.

---

## 4. `@bonyad/ravand`

### 4.1 Package

```
packages/ravand/
  package.json        exports ./app ./router ./table ./form ./layouts ./dialog, ./skills/*, ./llms.txt, ./docs/*
  skills/             agent skills in TanStack Intent format (§8)
  src/
    app/        RavandProvider/  createQueryClient/  errors.ts
    router/     types.ts  guard/  useCan/  useMenu/  useBreadcrumbs/  components/{PendingPage,ErrorPage,NotFoundPage}/
    table/      tableHook.ts  search/{tableSearch,useTableSearch}/
                components/{DataTable,DataTableToolbar,DataTablePagination,DataTableViewOptions,DataTableSelectionBar}/
                headers/{DataTableColumnHeader}/
                cells/{TextCell,NumberCell,MoneyCell,DateCell,StatusCell,BooleanCell,LtrCell}/
                columns/selectColumn/
    form/       formHook.ts  fields/<one folder per field>/  components/{Form,FormActions}/  hooks/{useLeaveGuard,useFieldProps}/
    layouts/    MainLayout/  PageLayout/  TabLayout/
    dialog/     modal/ (createModal, showModal, useModal)  ConfirmButton/  FormDialog/
```

**File rules** (the same as in Ravand v2):

- A module's folder matches its subpath: `src/table` is `@bonyad/ravand/table`.
- Every public component or hook has a folder named exactly like the export. The folder holds
  `<Name>.tsx` and `<Name>.test.tsx`.
- Each `index.ts` lists its exports by name, never with `export *`. Every export has TSDoc with an
  `@example`.
- A module imports another module only through that module's `index.ts`.
- Ravand imports UI only from `@bonyad/ui/<name>`, and never renders markup that ui or shadcn already
  provides.

**Peer dependencies:**

- React 19
- `@bonyad/ui` (same version)
- `@tanstack/react-router` 1.170+
- `@tanstack/react-query` 5.108+
- `@tanstack/react-table` 9.3+
- `@tanstack/react-form` 1.33+
- `zod` 4
- `@tabler/icons-react` 3

### 4.2 Where TanStack and shadcn meet

| Area    | TanStack gives                                            | shadcn gives                                                                                                                               | Ravand                                                                                                            |
| ------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Forms   | `createFormHook`, `useAppForm`, `AppField`                | `Field`, `FieldLabel`, `FieldDescription`, `FieldError` and the inputs (TanStack Form guide)                                               | Field components use the guide's markup, are registered in `createFormHook` and are named after the shadcn input. |
| Tables  | v9 `createTableHook`, `useAppTable`, features             | `Table` parts and the data-table recipe names (`DataTableColumnHeader`, `DataTablePagination`, `DataTableViewOptions`, `DataTableToolbar`) | Builds the recipe's components once, registers them in `createTableHook` and adds URL state.                      |
| Routes  | file routes, `staticData`, `beforeLoad`, `validateSearch` | `Sidebar` (+ `SidebarProvider`, `SidebarInset`), `Breadcrumb`, `Tabs`                                                                      | Typed `staticData` drives a shadcn sidebar, breadcrumb and tabs.                                                  |
| Dialogs | Router's `useBlocker`                                     | `Dialog`, `AlertDialog`, `Drawer` and the responsive-dialog recipe                                                                         | `createModal` / `showModal`, `ConfirmButton` (AlertDialog) and `FormDialog` (Dialog or Drawer).                   |
| Toasts  | Query's `MutationCache` + `meta`                          | `sonner`                                                                                                                                   | A typed mutation `meta.successMessage` shows a sonner toast.                                                      |

shadcn's data-table recipe is written for TanStack Table v8 (`useReactTable`), while Ravand uses
v9's `createTableHook`. Only the API version differs: the component names and markup are the
recipe's.

### 4.3 `ravand/app`

```tsx
// routes/__root.tsx (mounted inside the router so modals can use router hooks)
// Defaults to English (en-US, LTR). Pass locale="fa-IR" for Persian (RTL).
<RavandProvider locale="fa-IR" errors={errors}>
  <Outlet />
</RavandProvider>
```

- **`RavandProvider`** mounts ui's `DirectionProvider` and `LocaleProvider`, `TooltipProvider`,
  `ThemeProvider` (`next-themes`), `HotkeysProvider`, the modal provider and sonner's `Toaster`.
  It defaults to `locale="en-US"` and `dir={localeDirection(locale)}` (`dir` can be set
  independently of `locale`). It also accepts `currency`, `strings` (Ravand texts), `uiStrings`
  (`@bonyad/ui` texts), `theme`, `hotkeys`, and `errors`. English and Persian texts ship built in;
  other languages supply `strings` and `uiStrings` (missing keys fall back to English).
- **`createQueryClient`** sets these defaults:
  - queries don't retry on 4xx errors and retry twice on others;
  - nothing refetches on window focus;
  - mutations never retry.

  Its `MutationCache` reads the typed `meta`: `successMessage` shows a toast and `invalidates`
  invalidates query keys. A failure that the form can't map to a field shows one error toast.

- **`ErrorsAdapter`** (`toMessage`, `toFieldErrors`) is the only code that knows the backend's
  error format.

### 4.4 `ravand/router`

Ravand uses TanStack file routes, and the rest of the router module is the same as in Ravand v2
§4.2:

- **Typed `staticData`:** `title`, `icon`, `permission`, `menu`, `tab` and `hotkey` (see §4.9).
- **Permissions:** the app declares its permission union through Ravand's `Register`.
- **`guard()`:** goes once on the protected layout. It redirects signed-out users and throws
  `AccessDeniedError`.
- **Hooks:** `useCan()`, `useMenu()`, `useBreadcrumbs()` and `useRouteHotkeys()`.
- **Router defaults:** `PendingPage`, `ErrorPage` and `NotFoundPage`, built from ui's `Skeleton`,
  `Empty` and `Button`.

`staticData.icon` takes a Tabler icon component (type `Icon` from `@tabler/icons-react`):

```ts
import { IconPackage } from '@tabler/icons-react'

export const Route = createFileRoute('/(app)/orders/')({
  staticData: {
    title: 'سفارش‌ها',
    icon: IconPackage,
    permission: 'orders.view',
    menu: true,
  },
  validateSearch: ordersSearch,
  component: OrdersListPage,
})
```

### 4.5 `ravand/table`

#### The factory

```ts
// packages/ravand/src/table/tableHook.ts
export const ravandTableOptions = {
  features: tableFeatures({
    rowPaginationFeature,
    rowSortingFeature,
    rowSelectionFeature,
    columnVisibilityFeature,
    columnPinningFeature,
    paginatedRowModel: createPaginatedRowModel(),
    sortedRowModel: createSortedRowModel(),
    sortFns,
  }),
  manualPagination: true,
  manualSorting: true,
  tableComponents: {
    DataTable,
    DataTableToolbar,
    DataTablePagination,
    DataTableViewOptions,
    DataTableSelectionBar,
  },
  headerComponents: { DataTableColumnHeader },
  cellComponents: {
    TextCell,
    NumberCell,
    MoneyCell,
    DateCell,
    StatusCell,
    BooleanCell,
    LtrCell,
  },
}
export const {
  useAppTable,
  createAppColumnHelper,
  useTableContext,
  useHeaderContext,
  useCellContext,
} = createTableHook(ravandTableOptions)
```

#### URL contract and wiring

`tableSearch({ filters, sort, defaultSort, pageSize, pageSizes, pagination })` builds the list's URL
contract, and `useTableSearch(route, schema)` wires it to the table:

- **One plain zod schema**, passed as `validateSearch`. Bad values fall back to their defaults
  (`.catch`), and `page`, `pageSize` and `sort` are wrapped in `.default()`. So every key is
  optional in links and `navigate`, and always set in the output.
- **Short URLs.** TanStack Router writes validated values back into the URL, so the route adds
  `search: { middlewares: tableSearchMiddlewares(schema) }` (TanStack's `stripSearchParams` with
  the schema's defaults). The URL stays `/orders`, not `/orders?page=1&pageSize=20&sort=…`.
- **Paging keys.** `page` is 1-based. Cursor lists use one `cursor` key, and
  `DataTablePagination` takes the API's `{ next, prev }`, where `prev: ''` means "the first page".
  That fits Django REST Framework and the demo's API. Relay-style `after`/`before` wasn't needed.
- **Filter kinds.** The filter bar is described only by each filter's schema and its
  `.meta({ label, options, placeholder })`:

  | Schema         | Control              |
  | -------------- | -------------------- |
  | string         | text box             |
  | enum           | `Select`             |
  | array of enums | faceted multi-select |
  | boolean        | `Select`             |
  | number         | `NumberInput`        |
  | `dateRange()`  | `DateRangePicker`    |

  `dateRange()` is one URL value, `from~to` in ISO dates; read it back with `parseDateRange`.

- **Updates.** Filter, sort and page-size changes go back to the first page. All list edits
  replace the history entry instead of adding one. Text and number filters are debounced by
  300 ms.
- **Search controller.** `useTableSearch` returns TanStack's controlled `pagination` and `sorting`.
  The search controller travels in `meta.ravand`, and the toolbar, header and pager read it from
  there.

#### The list page

```tsx
// modules/Orders/ListPage.tsx
const route = getRouteApi('/(app)/orders/')

export function OrdersListPage() {
  const search = route.useSearch()
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, ordersSearch),
    columns: orderColumns,
    data: orders.data?.items ?? [],
    rowCount: orders.data?.total,
  })

  return (
    <PageLayout actions={<CreateOrderButton />}>
      <table.AppTable>
        <table.DataTableToolbar />
        <table.DataTable query={orders} />
        <table.DataTablePagination />
      </table.AppTable>
    </PageLayout>
  )
}
```

```tsx
// modules/Orders/components/OrdersTable/columns.tsx
const col = createAppColumnHelper<Order>()

export const orderColumns = col.columns([
  selectColumn(),
  col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={ORDER_STATUS_LABELS}
        colors={ORDER_STATUS_COLORS}
      />
    ),
  }),
  col.accessor('total', {
    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.display({
    id: 'actions',
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  }),
])
```

#### What the components render (all from ui / shadcn parts)

- **`DataTable`**: renders shadcn's `Table` on desktop and responsive cards below `md` (`layout="auto"` default; `'table'` or `'cards'` to override).
  - While loading, it shows `Skeleton` rows (or skeleton cards in card mode).
  - On error, it shows an `Empty` with a retry button.
  - When the filters hide every row, it shows an `Empty` with "clear filters".
  - During `keepPreviousData` refreshes, it shows a `Spinner`.
  - The actions column sticks to the inline end in table mode.
  - In card mode, `columnDef.meta.card` (`'title' | 'subtitle' | 'badge' | 'field' | 'hidden'`) maps columns into card slots (with zero-config defaults), `renderCard` overrides one card's interior, and a compact header provides select-all and a sort `Select`.
- **`DataTableToolbar`**: the filter bar, built from the schema's `meta`.

  | Filter type   | Control                                                                  |
  | ------------- | ------------------------------------------------------------------------ |
  | string        | `InputGroup` search with instant clear, debounced                        |
  | enum          | `Select` (shows `label: value` when set)                                 |
  | enum array    | faceted filter (`Popover` + `Command`) with value badges and clear       |
  | boolean       | `Select` (yes / no)                                                      |
  | number        | `NumberInput`                                                            |
  | `dateRange()` | responsive clearable `DateRangePicker` (1 month on mobile, 2 on desktop) |

  Active filters appear below as removable chips with "clear filters". On mobile, the primary search stays inline and secondary filters move into a bottom `Drawer` with touch-friendly toggles/checkboxes, active count badge, and live result count. `DataTableViewOptions` handles column visibility (icon-only on mobile). If you pass children, they replace the generated bar, and `bind('status')` returns `{ value, onValueChange }` for any ui input.

- **`DataTableColumnHeader`**: a sort menu, shown only for fields in the schema's `sort` list.
- **`DataTablePagination`**: the data-table recipe's pager. Offset lists get «صفحهٔ ۲ از ۷» with
  first / previous / next / last; cursor lists get previous / next
  (`cursors={{ next, prev }}`). Both have a page-size `Select`, and the arrows point the right
  way in RTL.
- **`DataTableSelectionBar`**: appears when rows are selected and renders its children with them,
  for example `{(rows) => <BulkDeleteButton rows={rows} />}`.
- **Cells:**
  - `MoneyCell`, `DateCell` and `NumberCell` format values through `useRavandStrings()` (backed by
    `createFormatters` from `@bonyad/ui/lib/locale`, respecting `locale` and `currency`).
  - `StatusCell` renders a `Badge`, with one variant/color per value.
  - `LtrCell` renders `dir="ltr"` text, for codes and phone numbers.

Polling (`refetchInterval`), export, inline editing and expandable rows are plain TanStack.

### 4.6 `ravand/form`

#### The factory

```ts
export const ravandForm = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    Input,
    Textarea,
    PasswordInput,
    NumberInput,
    MoneyInput,
    Select,
    NativeSelect,
    Combobox,
    AsyncCombobox,
    Checkbox,
    RadioGroup,
    Switch,
    Slider,
    DatePicker,
    DateRangePicker,
    InputOTP,
    FileDropzone,
  },
  formComponents: { SubmitButton },
})
export const { useAppForm, withForm, withFieldGroup } = ravandForm
```

**Naming rule: a field has the name of the ui component it renders.** An agent that knows `<Input>`
knows `field.Input`, and one that knows `<Combobox>` knows `field.Combobox`. The only field without
a component of the same name is `AsyncCombobox`, a `Combobox` that loads its options with
`query={(text) => queryOptions}`.

Every field renders exactly the markup from shadcn's TanStack Form guide:

```tsx
<Field data-invalid={isInvalid}>
  <FieldLabel htmlFor={field.name}>{label}{required && ' *'}</FieldLabel>
  <Input id={field.name} name={field.name} value={…} onBlur={field.handleBlur}
         onChange={…} aria-invalid={isInvalid} {...props} />
  {description && <FieldDescription>{description}</FieldDescription>}
  {isInvalid && <FieldError errors={field.state.meta.errors} />}
</Field>
```

- `isInvalid` means the field is touched or the form was submitted, and the value is invalid, as in
  the guide.
- `required` comes from the form's zod schema, and a field can override it.
- Inputs that accept numbers normalize non-Latin digits (Persian, Arabic, etc.) to Latin ones (`toLatinDigits`) and report `number | undefined`.
- Extra props go to the inner ui component, so `field.Input` accepts every `Input` prop.

#### A form

```tsx
export function OrderForm({
  order,
  onSuccess,
}: {
  order?: Order
  onSuccess: () => void
}) {
  const save = useMutation(saveOrder(order?.id))
  const form = useAppForm({
    defaultValues: order ? toOrderFormValues(order) : emptyOrderForm,
    validators: { onChange: orderFormSchema },
    onSubmit: async ({ value }) => {
      await save.mutateAsync(orderFormSchema.parse(value))
      onSuccess()
    },
  })
  useLeaveGuard(form)

  return (
    <Form form={form}>
      <FieldGroup className="md:grid md:grid-cols-2">
        <form.AppField name="code">
          {(f) => <f.Input label="کد سفارش" dir="ltr" />}
        </form.AppField>
        <form.AppField name="status">
          {(f) => <f.Select label="وضعیت" options={ORDER_STATUS_LABELS} />}
        </form.AppField>
        <form.AppField name="total">
          {(f) => <f.MoneyInput label="مبلغ" />}
        </form.AppField>
        <form.AppField name="customerId">
          {(f) => (
            <f.AsyncCombobox
              label="مشتری"
              query={customersQuery}
              getLabel={(c) => c.name}
            />
          )}
        </form.AppField>
      </FieldGroup>
      <FormActions>
        <form.SubmitButton>ذخیره</form.SubmitButton>
      </FormActions>
    </Form>
  )
}
```

- **`Form`** renders `<form.AppForm>` around `<form noValidate>` and submits through TanStack Form.
  When the server returns errors, `toFieldErrors` puts them on the fields and `toMessage` shows an
  `Alert` at the top.
- **`FormActions`** renders where it is on a page. Inside a `FormDialog`, it moves into the
  `DialogFooter` or `DrawerFooter`, so the same form works in both places without form ids.
- **`useLeaveGuard(form)`** uses Router's `useBlocker` and an `AlertDialog` to warn before leaving
  with unsaved changes. It is off while the form is submitting.
- **App-specific fields:** add them with
  `ravandForm.extendForm({ fieldComponents: { MobileInput } })` and build them with
  `useFieldProps()`, which returns the `Field` wiring (id, value, handlers, `isInvalid`, errors).
- **Advanced cases:** dependent fields, arrays and cross-field validation use TanStack's own tools
  (`listeners`, `form.Subscribe`, `mode="array"`) and zod's (`.superRefine`).

### 4.7 `ravand/layouts`

Three layout components built from the parts of shadcn's sidebar block and driven by `staticData`,
with no new visual components.

- **`MainLayout`** is the component of `routes/(app)/__layout.tsx`. From the outside in:
  - `SidebarProvider` wraps the page.
  - `Sidebar` holds the menu built from `useMenu()`: `SidebarGroup`, `SidebarMenu`,
    `SidebarMenuButton render={<Link/>}`, collapsible sub-menus, and the mobile `Sheet` that
    shadcn's sidebar already has. The sidebar opens on the inline start, which is the right side in
    RTL.
  - `SidebarInset` holds a header (`SidebarTrigger` plus `brand` and `toolbar` slots) and then the
    `<Outlet/>`.
- **`PageLayout`** renders, in order:
  - a `Breadcrumb` from `useBreadcrumbs()`;
  - the title, from `staticData.title`, or from the `title` prop for entity names;
  - the description and `actions`;
  - then the content. It also sets the document title.
- **`TabLayout`** is the component of a parent route. It renders:
  - a `PageLayout` header;
  - `Tabs` built from the child routes that have `staticData.tab`, filtered by permission, with
    optional badges, each tab a link;
  - then the `<Outlet/>`.

- **`CommandPalette`** (`Mod+K`) is shadcn's `CommandDialog` for the `toolbar` slot: the menu, every
  named shortcut on the page (TanStack's registrations, which it can trigger), the theme switch,
  then the app's own `CommandGroup`s.

### 4.8 `ravand/dialog`

Raw shadcn has dialogs but no way to open one from code. Ravand adds that, plus the two dialog
patterns the research found most often.

- **`createModal` / `showModal` / `hideModal` / `useModal`**: imperative modal helpers built on
  `@ebay/nice-modal-react`.
  `modalDialogProps(modal)` binds any shadcn `Dialog`, `AlertDialog`, `Sheet` or `Drawer` to a
  modal: it is open while visible, hides on close, and unmounts after the animation.
- **`showConfirm(options): Promise<boolean>`**: a yes/no `AlertDialog` opened from code.
  `useLeaveGuard` uses it.
- **`ConfirmButton`**: an `AlertDialog` that does the
  following:
  - asks for confirmation;
  - runs an async action and shows a pending state while it runs;
  - shows a failure inside the dialog through `errors.toMessage`;
  - closes on success.

  Its children add extra content to the dialog.

- **`FormDialog`**: shadcn's responsive-dialog recipe. It is a `Dialog` on desktop and a `Drawer`
  on mobile (via `useIsMobile`), with a title, a body, and a footer that receives the form's
  `FormActions`.

```tsx
export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="سفارش جدید">
      <OrderForm onSuccess={modal.hide} />
    </FormDialog>
  )
})
// anywhere: showModal(CreateOrderDialog)
```

### 4.9 Keyboard shortcuts (TanStack Hotkeys)

Shortcuts are TanStack Hotkeys (`@tanstack/react-hotkeys`, a peer dependency), exposed as is: apps
call `useHotkey`. Ravand adds no registry of its own. It mounts the provider, registers the same
keys in every panel, and builds its help and palette from TanStack's registrations.

| Layer     | Keys                               | How                                                                                                                                                                                                                                                                   |
| --------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app`     | `?`                                | `RavandProvider` mounts `HotkeysProvider` (props via `hotkeys`) and the shortcuts dialog: the page's named shortcuts by `meta.group`, and the single-key switch (`suspendCharacterKeys`, WCAG 2.1.4). `ravandHotkeys`, `HotkeyKbd`, `useShortcuts`, `outsideOverlay`. |
| `dialog`  | —                                  | `createModal` and `ConfirmButton` render in `ModalHotkeysScope`, an exclusive scope: the page's keys pause behind a dialog.                                                                                                                                           |
| `form`    | `Mod+S`, `Mod+Enter`               | `Form` submits with `requestSubmit()` while focus is inside it, so two forms never both submit; `SubmitButton` gets `aria-keyshortcuts`.                                                                                                                              |
| `router`  | `staticData.hotkey`                | `useRouteHotkeys` opens the route; a route with params only while its parent is open (tabs of different pages share keys).                                                                                                                                            |
| `layouts` | `Mod+B`, `Mod+K`                   | `MainLayout` toggles the sidebar and calls `useRouteHotkeys`; `CommandPalette`.                                                                                                                                                                                       |
| `table`   | `/`, `J` `K` `X` `Enter`, `Escape` | Search box; row focus, selection and the row's first link (table layout, the focused table or else the first); clear the selection.                                                                                                                                   |

Rules: no raw `keydown` listeners in apps (`ravand check`: `keyboard-listener`); single-character
page keys are off in text fields (TanStack's default) and while focus is in a dialog or menu.

---

## 5. App structure

This is the standard app layout:

```
src/
  main.tsx       z.config(…) · createQueryClient · <QueryClientProvider><RouterProvider/></QueryClientProvider>
  index.css      @import "@bonyad/ui/styles.css" · @import "@bonyad/ravand/styles.css"
  router.ts      createRouter({ routeTree, context: { queryClient, auth }, default*Component })
  routes/        thin: staticData + beforeLoad / validateSearch / loader + component
    __root.tsx   <RavandProvider locale="…" errors={errors}><Outlet /></RavandProvider>
    (auth)/login.tsx  (app)/__layout.tsx  (app)/orders/index.tsx  …
  modules/
    Panel/       auth.ts, errors.ts, form.ts (only with extendForm)
    API/         HTTP client, generated API, token refresh (app-owned)
    Orders/      api.ts  schemas.ts  constants.ts  types.ts
                 ListPage.tsx  CreatePage.tsx  EditPage.tsx  DetailPage.tsx
                 components/OrdersTable/columns.tsx  components/OrderForm/OrderForm.tsx  …
  components/ui/ only if the app copies a shadcn component to change it (§7)
```

**Rules:**

- Route files hold only route options.
- A page is named `<Feature><Role>Page` and lives in `<Role>Page.tsx`.
- A component lives in `components/<Name>/<Name>.tsx`.
- Only `api.ts` uses the HTTP client.
- Imports use `@/` across modules and relative paths inside a module. From packages, imports use
  subpaths only.

---

## 6. Docs

The docs live across two deployed apps, guideline docs in the repo, and docs inside each published
package. The MCP servers serve those same package docs (§8).

### 6.1 `apps/frontend-hub`: the docs hub

An English, left-to-right site built with Bonyad itself, on TanStack Router. It is deployed on its
own with a Dockerfile and nginx. Nothing on it is written twice: every page reads repository files,
so the site can't drift from the code.

| Route         | Content                                                                                                       | Read from                           |
| ------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `/`           | the packages with install snippets; links to Storybook, the demo and every section                            | —                                   |
| `/components` | a live RTL form made of real components; every component with its Storybook and shadcn links; a filter        | `packages/ui/shadcn.lock.json`      |
| `/ravand`     | one section per recipe (setup, offset list, row and bulk actions, cursor list, form and dialog, tabs, denied) | the demo's files (`?raw`)           |
| `/brandbook`  | primary and secondary (light and dark, click to copy), YekanBakh weights, radius, the theme file              | `packages/ui/src/styles/theme.css`  |
| `/configs`    | the presets, with view, copy and download                                                                     | `packages/ui/configs/*`             |
| `/wiki`       | the package guides and the guidelines in `docs/`                                                              | `packages/*/README.md`, `docs/*.md` |

- **Links to the other sites** are build-time variables: `VITE_STORYBOOK_URL`, `VITE_DEMO_URL` and
  `VITE_REPOSITORY_URL`. They default to `/storybook/`, `/demo/` and the repository URL.
- **Tests:** `tests/hub.spec.ts` checks that every page loads, axe passes, and the content is the
  real file. CI runs it next to the demo's and Storybook's browser tests.

### 6.2 `apps/storybook`

Storybook 10, deployed on its own (Dockerfile + nginx). Every story renders inside
`DirectionProvider` and `LocaleProvider`, with separate Direction and Locale toolbars and a
light/dark toggle. It uses the ui source through the `bonyad-source` condition.

- **Raw component stories are generated.** The sync writes shadcn's official `<name>-example` for
  every component into `src/examples/`, and one `AllStates` story per component into
  `src/stories/ui/`. That is 54 stories (`direction` has no example). The examples show every
  variant the shadcn docs show. Stories for Bonyad's additions are written by hand.
- **a11y:** `tests/a11y.spec.ts` runs axe on every story, in light and dark, against the static
  build.
  - shadcn's example content breaks some rules by itself, such as icon-only buttons without a
    label. Those rule ids are recorded per story in `tests/a11y-baseline.json`.
  - A new violation fails the test, and so does a baseline entry that has been fixed, so the list
    only shrinks.
  - The theme's contrast fixes (§3.3) came out of this test.
- **Visual:** `tests/visual.spec.ts` takes a screenshot of every story, in light and dark, and
  compares it with Linux baselines. The baselines are made with `pnpm test:visual:baselines`, which
  runs CI's Playwright image in Docker. The CI job stays non-blocking until the
  first baselines are committed.

### 6.3 `docs/` in the repo

These are guidelines for people working on Bonyad itself:

- `architecture.md`
- `component-guidelines.md` (raw vs addition, the sync check, patches)
- `styling-guidelines.md`
- `accessibility.md`
- `testing.md`
- `storybook-guidelines.md`
- `ravand-guidelines.md`
- `mcp-guidelines.md`
- `mcp-eval-results.md`

`specs/`, `research/` and `decisions/` sit next to them.

### 6.4 Inside each package

- **`README.md`**, **`AGENTS.md`**, **`llms.txt`**, **`llms-full.txt`** and **`docs/*`**, built by
  `build-llms.mjs` from TSDoc and examples. For Ravand, the examples are the files in `apps/demo`.
- **`templates/`** (in `@bonyad/ui`): copy-in docs for consumer repos, such as
  `using-bonyad-ui.md`, `ravand-recipes.md` and an `AGENTS.md` snippet.
- **`skills/`** (§8.1).

### 6.5 `apps/demo`

A full demo panel running on MSW:

- offset and cursor lists;
- forms;
- dialogs;
- tabs;
- a route the user isn't allowed to see.

It is deployed next to the hub, and it doubles as the starter template for a new panel.

---

## 7. Escape hatches

Nothing in ui or Ravand is mandatory below the page level.

| Need                                     | Way out                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Change a shadcn component for one app    | `shadcn add <name>` into the app's `components/ui/` and edit it there. The rest still come from the package. |
| A shadcn component that ui doesn't ship  | `shadcn add` it in the app. Ask for it in ui once a second app needs it.                                     |
| A field Ravand doesn't have              | `extendForm({ fieldComponents })` + `useFieldProps()`                                                        |
| A form field written by hand             | shadcn's TanStack Form guide markup inside `form.AppField` / `form.Field`. It is valid as is.                |
| Your own cell, header or table component | your own `createTableHook({ ...ravandTableOptions, … })`                                                     |
| A table feature Ravand doesn't register  | add it in your own `createTableHook`, or use `useTable` directly. `DataTable` still renders it.              |
| A custom filter bar                      | children of `DataTableToolbar` + `bind(key)`, or no toolbar at all                                           |
| A page that isn't a list or a form       | plain React + `PageLayout`                                                                                   |
| Anything else                            | raw TanStack / React, with a `// ravand-escape: <reason>` comment so reviews and evals can count it          |

---

## 8. AI layer

Each package ships its own guidance. It is generated from the same source as the docs, so it can't
drift from the code.

### 8.1 Inside the package

| Item                 | `@bonyad/ui`                                                                                | `@bonyad/ravand`                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md` snippet  | the import rule, language/direction, the theme rule, Bonyad's additions, "don't edit `ui/`" | the recipes, the file and route rules, the escape hatches                                                                 |
| `skills/` (Intent)   | `ui-setup`, `ui-components`, `ui-theme`                                                     | `ravand-setup`, `ravand-list-page`, `ravand-form`, `ravand-routes`, `ravand-dialogs`, `ravand-hotkeys`                    |
| `requires:`          | —                                                                                           | TanStack's own skills (`@tanstack/router-core#search-params`, `@tanstack/react-table#table-state`, …) and `ui-components` |
| `llms.txt`, `docs/*` | from TSDoc + examples                                                                       | from TSDoc + the `apps/demo` files                                                                                        |

When an app installs a package, pnpm 12 lists the skills shipped inside it, and `pnpm approve`
wires them in. Skills reach every app through the normal install.

### 8.2 MCP servers

Both servers are read-only and run over stdio (local) or HTTP (hosted). Each serves a manifest built
into its package, so it works without the repo on disk.

**`@bonyad/ui-mcp`**

| Tool                 | Returns                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ui_list_components` | every component: name, raw or addition, a one-line purpose                                                                                                                                       |
| `ui_get_component`   | import path, parts, props (from the types), examples, the shadcn doc link, RTL notes                                                                                                             |
| `ui_find_component`  | the best component for a described need, with the reason. The eval tunes it                                                                                                                      |
| `ui_doctor`          | a check of an app's setup: the CSS import (and no extra Tailwind import), `dir="rtl"` / `dir="ltr"` and `lang`, matching providers (`DirectionProvider` / `LocaleProvider`), edited `ui/` copies |

**`@bonyad/ravand-mcp`**

| Tool                  | Returns                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `ravand_list_recipes` | the recipes: list page, cursor list, form page, form dialog, detail, tabs, confirm, bulk action  |
| `ravand_get_recipe`   | every file of a recipe, from `apps/demo`, with the rules that apply                              |
| `ravand_get_api`      | the signature, TSDoc and example of any export                                                   |
| `ravand_scaffold`     | the files for `list`, `form`, `dialog` or `tabs <Feature>`, filled in, for the agent to write    |
| `ravand_check`        | the §5 rules run on given files: route-file contents, imports, page names, `ravand-escape` count |

`ravand_scaffold` and `ravand_check` share their code with a CLI (`pnpm ravand add …`,
`pnpm ravand check`), so people and agents get the same result.

### 8.3 Measured, not assumed

- **The tasks:** about 12 frozen tasks that cover both packages. Examples:
  - an offset list, and a cursor list with bulk delete;
  - a form page with a server error on a field, and a form dialog;
  - a tabbed edit page, a dependent field, and a custom field added through `extendForm`;
  - a Jalali date filter, and a re-branded theme.
- **The grading:** `tsc`, the tests, `ravand check` and `ui_doctor` grade each task for every model
  the team uses, strong and cheap, before every release.
- **The method:** reproducible eval tasks and a shared record format.

---

## 9. Origins & Architecture Notes

| Layer                     | Location                                                   |
| ------------------------- | ---------------------------------------------------------- |
| `@bonyad/ravand`          | `packages/ravand/src/*` built directly on `@bonyad/ui`     |
| Demo panel (MSW)          | `apps/demo`                                                |
| External research         | `docs/research/2026-11-30/04-external-rnd.md`              |
| Tooling, CI and releases  | repository root (`.gitlab-ci.yml`, `release.config.*.cjs`) |
| Docs hub, Storybook, MCPs | `apps/frontend-hub`, `apps/storybook`, `packages/*-mcp`    |
| YekanBakh font and theme  | `@bonyad/ui` (`fonts/`, `theme.css`)                       |

## 10. Phases

| #   | Phase                                                                                                                                                                  | Done when                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | Set up the monorepo: pnpm 12, TS 7, oxlint/oxfmt, Turbo, a CI skeleton, public `@bonyad` scope on npm, `AGENTS.md`                                                     | `pnpm build lint test check-types` pass on empty packages, and a test package publishes to `@bonyad`                                         |
| 1   | ui: `shadcn init` (base-vega, rtl, tabler), add the component set, `theme.css` and the fonts, exports, configs, the `shadcn:sync` check, Storybook for every component | an app installs the tarball and imports `button` and `sidebar`, which render RTL in YekanBakh and the brand colours. The sync check is green |
| 2   | ui additions: `lib/persian`, the Jalali calendar, the date pickers, number / money / password inputs, the file dropzone                                                | each one has stories, keyboard/RTL/axe tests and docs                                                                                        |
| 3   | Move Ravand in (§9), switch it to `@bonyad/ui` and restructure its modules                                                                                             | Ravand builds, its existing tests pass and the demo compiles                                                                                 |
| 4   | Ravand table, form, router + layouts, dialog and app, in three parallel tracks                                                                                         | the demo is a full panel: both kinds of list, a bulk action, a form page with server errors, a form dialog, tabs and a denied route          |
| 5   | Docs: frontend-hub (wiki, components, ravand, brandbook, configs), Storybook and demo deploys, the repo guideline docs                                                 | the hub, Storybook and demo are deployed from CI                                                                                             |
| 6   | AI layer: skills, AGENTS snippets, templates, the llms/docs build, both MCP servers, the `ravand` CLI, the eval baseline                                               | the baseline is recorded and `0.1.0` of all four packages is released                                                                        |

**Status (2026-12-01).**

- **Phase 0 is done.** Packages are configured for public npm publishing under `@bonyad`.
- **Phase 1 is done.**
  - `@bonyad/ui` has 55 components on tailwind-variants, the theme, YekanBakh, explicit exports and
    the consumer presets.
  - `shadcn:sync` and `shadcn:check` work, and Storybook has 54 generated stories.
  - axe passes on 108 story/theme runs.
  - The tarball works in a fresh Vite app with one CSS import: RTL, YekanBakh and the brand
    colours, in light and dark.
  - Open: record the Linux visual baselines (needs Docker), then make `test:visual` blocking.
- **Phase 2 is done.**
  - `lib/persian` and the seven additions in §3.4, each with stories, tests and README docs.
  - 28 unit tests pass, plus 142 axe runs and 2 real-browser keyboard tests.
  - Building them found an upstream bug: shadcn's base-* `CalendarDayButton` never attaches its
    ref, so arrow keys didn't move focus in any calendar. `patches/calendar-day-button-ref.patch`
    fixes it, and a test covers it.
- **Phase 3 is done.**
  - `@bonyad/ravand` and the demo are in this repo on `@bonyad/ui`.
  - All 24 test files pass, 62 tests (`DatePicker` is date-only).
  - Ravand builds and type-checks. The demo builds and runs in Chromium on MSW: orders, the
    quick-order dialog with validation, the edit page, and a denied route.
  - **Field renames.** Fields are named after shadcn: `TextField` → `Input`, `TextArea` →
    `Textarea`, `PasswordField` → `PasswordInput`, `NumberField` → `NumberInput`, `MoneyField` →
    `MoneyInput`, `DateField` → `DatePicker`, `DateRangeField` → `DateRangePicker`, `OtpField` →
    `InputOTP`, `FileField` → `FileDropzone`. They all render shadcn's Field markup through one
    internal `FieldFrame`.
  - **Changed values.** `DatePicker` stores `"yyyy-MM-dd"` (date-only). `FileDropzone` stores
    `File[]`.
  - **No import cycle.** `FormActionsTarget` lives in `dialog` (frames provide it) and `form`
    re-exports it, so `form → dialog → app` stays one-way. `RavandProvider` mounts the modal
    provider from the leaf file `dialog/modal/modal.ts`.
  - **Left for phase 4:** the `NativeSelect`, `Switch` and `Slider` fields, `useBreadcrumbs` and
    `TabLayout`, and access denied inside the layout. All three are done in phase 4.
- **Phase 4 is done.** The demo is a full panel.
  - **Orders** (offset list):
    - search, a faceted status filter and a Jalali date range;
    - sort by code, amount or date, and paging, all in the URL;
    - row selection with bulk delete, and row actions (open, delete).
  - **Order page:** tabs (summary, items in an in-memory table, edit) with a breadcrumb trail. The
    form page shows the server's 422 "duplicate code" on its field, and the quick-create dialog
    works.
  - **Logs** (cursor list): a level filter, previous and next.
  - **Reports:** «access denied» inside the shell.
  - **Tests:**
    - Ravand: 93 tests in 36 files, covering the table, layouts and the new fields.
    - `apps/demo/tests/panel.spec.ts`: 8 end-to-end tests in Chromium, which walk every recipe
      and run axe on each page. CI runs them next to the Storybook tests.
  - **New Ravand API:**
    - `@bonyad/ravand/table` (§4.5) and `tableSearchMiddlewares`;
    - `useBreadcrumbs`, rendered by `PageLayout`;
    - `TabLayout`: tabs are links to child routes with `staticData.tab`;
    - `MainLayoutError`: the protected layout's `errorComponent`, so errors keep the sidebar;
    - the `NativeSelect`, `Switch` and `Slider` fields.
  - **Bugs found by the end-to-end axe run, and fixed:**
    - `MainLayout` had a second `<main>` inside `SidebarInset`, which is already `<main>`;
    - the sidebar wasn't a landmark;
    - the error pages had no `h1`;
    - the popovers of `DatePicker`, `DateRangePicker` and the faceted filter had no name.
  - **Bug found by a flaky test, and fixed:** `NumberInput` restored the caret in a
    `requestAnimationFrame`, so a fast second digit could land at the end. It now restores it in
    a layout effect.
  - **The type dependency on ui's build is gone.** Ravand's tests and type-check, and the demo's,
    resolve `@bonyad/ui` from source (`bonyad-source`), so they no longer need ui's `dist`. The
    `dev` watch scripts of ui and Ravand were removed: they wrote JavaScript-only builds into
    `dist` and broke every type-check while `pnpm dev` ran.
  - **Fixed later (2026-12-02):** the shadcn sidebar's RTL border sat on the outer edge, and its
    mobile-sheet title was English (`"Sidebar"`). `patches/sidebar-rtl.patch` fixes the border
    (and `side` now defaults to the inline start); `i18n/components.fa.json` makes the
    components' built-in strings Persian.
- **Phase 5 is done.**
  - **`apps/frontend-hub`** (§6.1): seven pages, every one read from repository files. Its 11
    browser tests check that each page loads, passes axe, and shows the real file.
  - **Guideline docs** in `docs/`: `architecture`, `component-guidelines`, `styling-guidelines`,
    `accessibility`, `testing`, `storybook-guidelines` and `ravand-guidelines`. The wiki renders
    them.
  - **Deploy:**
    - one Dockerfile per site (hub, Storybook, demo), each nginx with a SPA fallback;
    - the build context is the repo root (`.dockerignore`);
    - the base images are build args that default to official Docker Hub images.

    Pushing images and serving them is handled outside this repo.

  - **Visual baselines:** 142 Linux screenshots, recorded in Docker with CI's Playwright image.
    `test:visual` in CI is now blocking.
- **Phase 6 is built; the release waits for the first commit** (2026-12-02).
  - **One knowledge source** (`tooling/knowledge`): it reads the packages' own source and writes
    `knowledge.json`, `llms.txt`, `llms-full.txt` and `docs/*.md`. ui: 62 components (55 raw + 7
    additions) with exports, `tv` variants, `data-slot` parts, shadcn's descriptions, the generated
    examples and the additions' TSDoc; the Persian helpers; the theme. Ravand: 129 exports in 6
    modules with signature, TSDoc and `@example`; the 7 recipes as real demo files
    (`apps/demo/recipes.json`, which the hub's Ravand page now reads too). Its tests fail on a
    component without a description, an addition without an example or story, or a Ravand function
    without TSDoc.
  - **In the packages:** `AGENTS.md`, `skills/` in TanStack Intent format (ui: `ui-setup`,
    `ui-components`, `ui-theme`; Ravand: `ravand-setup`, `ravand-routes`, `ravand-list-page`,
    `ravand-form`, `ravand-dialogs`, which `require` TanStack's own skills), and the built
    `dist/llms.txt`, `llms-full.txt`, `knowledge.json` and `docs/` (also package exports).
  - **`@bonyad/ui-mcp`**: the four tools of §8.2. `ui_find_component` normalizes Persian and uses
    English/Persian synonyms (16 need → component cases tested). `ui_doctor` checks the stylesheet,
    the extra Tailwind import, `.npmrc`, `dir="rtl"`, providers, imports, icons, RTL classes and
    raw colours; the demo passes.
  - **`@bonyad/ravand-mcp`**: the five tools of §8.2 and the `ravand` CLI (`ravand add
    list|form|dialog|tabs <Feature>`, `ravand check`), sharing `src/core`. The check has 9 rules;
    the demo passes with 0 problems. "Templates" are this scaffold: `test:scaffold` scaffolds five
    features covering every combination of kinds inside a copy of the demo, regenerates the route
    tree, and `tsc` and `ravand check` pass.
  - Both servers run over stdio and stateless HTTP, with read-only annotations and `instructions`
    (evals show agents skip a server without them).
  - **Evals** (`tooling/evals`): 12 frozen tasks on a copy of the demo (the §8.3 list, with
    `extendForm` replaced by a dependent field + array, and a Jalali filter on the cursor list),
    graded by route-tree generation + `tsc`, `ravand check`, `ui_doctor` and per-task assertions.
    **Baseline recorded:** the starting workspaces fail 12/12 and the reference solutions pass
    12/12; CI re-checks both. **Model runs are not recorded yet:** they cost real usage, so they
    wait for the owner's go (`tooling/evals/README.md` has the commands).
  - **Docs:** `docs/ai-guidelines.md`, the MCP READMEs and the evals README are in the hub wiki;
    the hub home lists all four packages.
  - **`0.1.0` is not released:** releasing needs commits and the `NPM_TOKEN` secret configured for
    the `@bonyad` scope on npm. semantic-release starts at `1.0.0` when no tag exists, so tag
    the first commit `0.0.0` before the first `feat:` push to `main`; that
    release is `0.1.0` for all four packages.

Once phase 0 lands, phases 1–2 and phase 3 can run in parallel, because Ravand can build against
ui's raw components before the additions exist.

## 11. Open questions

None. The decisions are finalized: the font is YekanBakh, the icons are Tabler, status colours
are `success`, `warning`, `info` and `destructive` (a `color` prop), and packages publish publicly under `@bonyad` on npm.
