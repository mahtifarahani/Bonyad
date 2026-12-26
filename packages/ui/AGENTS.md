<!-- @bonyad/ui: copy this block into your app's AGENTS.md (or reference node_modules/@bonyad/ui/AGENTS.md). -->

## @bonyad/ui

- Components are raw shadcn/ui (UI SDK, `ui-sdk-vega`, RTL, Tabler icons). Any shadcn example works
  after one change: `@/components/ui/<name>` → `@bonyad/ui/<name>`. One subpath per component; there
  is no root import.
- `cn` and `tv` come from `tailwind-variants`. Never add cva, clsx, tailwind-merge or `@/lib/utils`.
- Icons: `@tabler/icons-react` only (`<IconPlus data-icon="inline-start" />` inside a Button).
- One stylesheet: a `.css` file with `@import "@bonyad/ui/styles.css";`, imported by the app's entry
  (it includes Tailwind; don't import tailwindcss again).
- Language and direction are separate: set `<html dir>` to match `<DirectionProvider direction="rtl" | "ltr">`
  (layout and arrow keys only), and `<html lang>` to match `<LocaleProvider locale="…" currency="…" strings={…}>`
  from `@bonyad/ui/locale` (texts, digits, calendar, currency). Default without providers: English (`en-US`), LTR.
  Persian: `<html lang="fa" dir="rtl">` + `<DirectionProvider direction="rtl">` + `<LocaleProvider locale="fa-IR">`.
  Use `localeDirection(locale)` from `@bonyad/ui/lib/locale` when switching languages at run time.
- Logical classes only: `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`. Never pick text, digits, or calendar from direction.
- UI SDK, not Radix or Base UI: there is no `asChild`. Compose with the `render` prop
  (`<DialogTrigger render={<Button variant="outline" />}>`, `<Button render={<Link to="/orders" />}>`). Base UI's `nativeButton` and
  its `Portal` / `Positioner` parts don't exist here.
- On phones (below 768px) every overlay (menu, select, combobox, popover, date picker, dialog, confirm,
  sheet) opens as a drawer at the bottom by itself. Use the normal components: never swap them for
  `Drawer` with `useIsMobile`, and never position an overlay by hand. Tooltips and hover cards don't
  open on touch, so say anything important elsewhere too.
- Colours: `primary` (electric blue) and `secondary` (a soft neutral surface); by
  meaning, `success` (done, approved), `warning` (needs attention), `info` (in progress) and
  `destructive` (error, delete), as `color` on `Button`, `Badge` and `Alert`, apart from the shape in `variant`:
  `<Badge variant="secondary" color="success">`. Hex values: `dist/docs/theme.md`. No hex
  values or arbitrary colours.
- Bonyad additions: `LocaleProvider` / `useLocale` (`@bonyad/ui/locale`), `DatePicker`/`DateRangePicker`
  (locale-aware: Jalali in `fa-IR`, Gregorian otherwise; ISO values), `JalaliCalendar`, `NumberInput`/`NumberStepper`/`MoneyInput`
  (follow `LocaleProvider` for digits and currency), `DateInput` / `TimeInput` (typed part by part;
  ISO date and `HH:mm`), `Autocomplete` (free text with suggestions; the value is the text, a choice from a list
  is `Combobox`), `TokenInput` (tags or emails, `string[]`), `TriggerMenu` (`@` and `/` in a textarea; its list
  stays at the caret on a phone too), `ColorPicker` (hex), `ImageCropper` with `cropImage`, `PasswordInput`,
  `FileDropzone`, `Truncate`
  (`@bonyad/ui/truncate`, single-line ellipsis with a `Tooltip` only when overflowing), `BottomNavigation`
  (`@bonyad/ui/bottom-navigation`, mobile bar with `mobileOnly`, `floating`/`docked` variants, sliding active indicator,
  and Apple safe-area spacing), `Tree`, `Listbox`, `Toolbar` and `Waterfall` (a request trace). Format numbers/money/dates with `useLocale()` or `@bonyad/ui/lib/locale`
  (`@bonyad/ui/lib/persian` for Persian-only helpers like `numberToWords` and `parseJalaliDate`). In Persian text,
  format every digit (`formatNumber(65)`, `formatDigits('13:30')` / `toPersianDigits('13:30')`).
- Don't edit `node_modules/@bonyad/ui`. To change a component for this app, copy it with
  `npx shadcn@latest add <name>` and `@bonyad/ui/configs/components.json`.
- Reference: `node_modules/@bonyad/ui/dist/llms.txt` (index), `dist/docs/<name>.md` (compact) and
  `dist/docs/<name>.examples.md` (every shadcn example); or the
  `@bonyad/ui-mcp` server (`ui_find_component`, `ui_get_component`, `ui_doctor`).
- Skills: `ui-setup`, `ui-components`, `ui-theme` (in `node_modules/@bonyad/ui/skills`).
