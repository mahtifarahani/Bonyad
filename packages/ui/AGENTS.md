<!-- @bonyad/ui: copy this block into your app's AGENTS.md (or reference node_modules/@bonyad/ui/AGENTS.md). -->

## @bonyad/ui

- Components are raw shadcn/ui (Base UI, `base-vega`, RTL, Tabler icons). Any shadcn example works
  after one change: `@/components/ui/<name>` → `@bonyad/ui/<name>`. One subpath per component; there
  is no root import.
- `cn` and `tv` come from `tailwind-variants`. Never add cva, clsx, tailwind-merge or `@/lib/utils`.
- Icons: `@tabler/icons-react` only (`<IconPlus data-icon="inline-start" />` inside a Button).
- One stylesheet: a `.css` file with `@import "@bonyad/ui/styles.css";`, imported by the app's entry
  (it includes Tailwind; don't import tailwindcss again).
- Direction, the same in both places: `<html lang="fa" dir="rtl">` and `<DirectionProvider direction="rtl">`,
  or `<html lang="en" dir="ltr">` and `<DirectionProvider direction="ltr">`.
- Logical classes only: `ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`.
- Base UI, not Radix: there is no `asChild`. Compose with the `render` prop
  (`<DialogTrigger render={<Button variant="outline" />}>`, `<Button render={<Link to="/orders" />}>`),
  plus `nativeButton={false}` when `render` swaps a button for a non-button element (link, `a`, `span`).
- Colours: `primary` (electric blue) and `secondary` (a soft neutral surface); by
  meaning, `success` (done, approved), `warning` (needs attention), `info` (in progress) and
  `destructive` (error, delete), as `color` on `Button`, `Badge` and `Alert`, apart from the shape in `variant`:
  `<Badge variant="secondary" color="success">`. Hex values: `dist/docs/theme.md`. No hex
  values or arbitrary colours.
- Persian & mobile additions: `DatePicker`/`DateRangePicker` (Jalali in RTL, Gregorian in LTR, ISO values), `NumberInput`/`NumberStepper`/`MoneyInput`,
  `PasswordInput`, `FileDropzone`, `BottomNavigation` (`@bonyad/ui/bottom-navigation`, mobile bar with
  `mobileOnly`, `floating`/`docked` variants, sliding active indicator, and Apple safe-area spacing);
  show numbers/money/dates with `@bonyad/ui/lib/persian`. No Latin digits inside Persian text:
  `formatNumber(65)`, `toPersianDigits('13:30')`.
- Don't edit `node_modules/@bonyad/ui`. To change a component for this app, copy it with
  `npx shadcn@latest add <name>` and `@bonyad/ui/configs/components.json`.
- Reference: `node_modules/@bonyad/ui/dist/llms.txt` (index), `dist/docs/<name>.md` (compact) and
  `dist/docs/<name>.examples.md` (every shadcn example); or the
  `@bonyad/ui-mcp` server (`ui_find_component`, `ui_get_component`, `ui_doctor`).
- Skills: `ui-setup`, `ui-components`, `ui-theme` (in `node_modules/@bonyad/ui/skills`).
