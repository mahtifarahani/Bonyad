<!-- @bonyad/ravand: copy this block into your panel's AGENTS.md (or reference node_modules/@bonyad/ravand/AGENTS.md). -->

## @bonyad/ravand (admin panel)

- TanStack's API, shadcn's names. Import from module subpaths only:
  `@bonyad/ravand/{app,router,table,form,layouts,dialog,agent}`; components from `@bonyad/ui/<name>`.
- Layout: `src/routes/` (thin route files) + recursive PascalCase `src/modules/<Feature>/`
  (`Page.tsx` exporting `<Feature>Page`, `modules/<Sub>/Page.tsx` exporting `<Feature><Sub>Page`,
  optional `Layout.tsx`, `api.ts`, `schemas.ts`, `constants.ts`, `types.ts`, `hooks/`, `utils/`,
  `components/<Name>/<Name>.tsx` + `index.ts` barrel) + `src/modules/Panel/` (`auth.ts`, `errors.ts`)
  - optional shared `src/components/<Name>/`, `src/hooks/`, `src/utils/`, `src/assets/`.
- Route files hold only route options: `staticData` (title, icon, permission, menu, tab),
  `beforeLoad`, `validateSearch`, `search.middlewares`, `loader`, `component`.
- Only `api.ts` calls the HTTP client (`queryOptions` / `mutationOptions`); mutations declare
  `meta: { successMessage, invalidates }` instead of try/catch + toast.
- Across modules import with `@/modules/...`; inside a module use relative paths.
- Lists: `tableSearch` (schemas.ts) → `validateSearch` + `tableSearchMiddlewares` (route) →
  `useTableSearch(route, schema)` spread into `useAppTable` (page). Forms: `useAppForm` + `form.AppField` + `field.<Input>`.
  Dialogs: `createModal` + `showModal`, `showConfirm`, `ConfirmButton`, `FormDialog`.
- Language and direction: `RavandProvider` defaults to English (`locale="en-US"`, `dir="ltr"`). Pass
  `locale="fa-IR"` for a Persian RTL panel (toman by default); for any non-Persian panel that shows
  money, set `currency` (ISO 4217, e.g. `currency="USD"`) on `<RavandProvider>` so `MoneyCell` and
  `formatMoney` format currency symbols and decimals instead of bare numbers (`unit` only appends a
  text suffix; a row with its own currency takes `<cell.MoneyCell currency={…} />` or
  `formatMoney(value, { currency })`). Pass `strings` and `uiStrings` for languages other than English and Persian (`dir`
  defaults to `localeDirection(locale)` and can be set independently). Keep `<html lang>` and
  `<html dir>` in sync.
- Permissions live in route `staticData.permission`; `guard()` runs once on the protected layout.
- Keyboard: TanStack's `useHotkey` (never a raw `keydown` listener), with `meta: { name }` so it
  shows in `?` and `CommandPalette`; a "new" button is `CreateButton`; route shortcuts are
  `staticData.hotkey: ['G', 'X']`.
- Every page, without being asked:
  - **Width:** pages with a lot of data (lists, dashboards, a record's page) use the full width. A page
    with little on it is centred with `<PageLayout width="narrow">` (settings, a search box, a short
    form) or `width="wide"` (a page-long form). Never your own `max-w-*` on the content: it leaves the
    page stuck to one side.
  - **Phones:** every overlay opens as a drawer at the bottom by itself below 768px; never swap a component for `Drawer` with `useIsMobile`.
  - **Long forms:** `<FormActions sticky>` keeps the buttons in view on a solid `bg-card` bar, on a phone in place of the bottom navigation (automatically ignored inside `FormDialog`).
  - **Keys:** every menu entry has `staticData.hotkey: ['G', '…']`, every tab `['G', '1'…]`, every
    list's "new" button (table, cards, tree or calendar; a link or a dialog) is `<CreateButton>` from
    `@bonyad/ravand/layouts`, which has the `C` key.
  - **Next and previous:** call `useRememberList('name', search)` on the list page, and pass
    `pager={<RecordPager {...useRecordPager({ ... })} record="…" />}` to `PageLayout` / `TabLayout`
    on the detail page for buttons + `ArrowRight` / `ArrowLeft` across the list's sort, filters and
    pages (skill `ravand-hotkeys`). Call `clearRememberedLists()` on sign-out.
  - **Links:** wherever a record is mentioned (an order's customer, a row's file) and that record already
    has a page the user may open, its name links there. Don't create a page only to have a target.
  - **Cut text:** use `<cell.TextCell truncate />` (or `truncate="max-w-48"`) in tables and
    `<Truncate>` from `@bonyad/ui/truncate` elsewhere so overflowing text shows in full in a `Tooltip`.
  - **Row actions:** use `actionsColumn<Row>((row) => …)` with `<RowAction label="…" />` (and
    `ConfirmButton`'s `tooltip` prop) so every table shares the same pinned last column, button size,
    `aria-label` and `Tooltip`.
- An app's own AI assistant works the page through `createPanelAgent({ router })` from
  `@bonyad/ravand/agent`. It never saves. Mark a control that saves without a TanStack mutation
  `data-agent-confirm="what it does"`; form fields are private unless `agent="readable"`.
- After adding or renaming route files, run `vite build` (or the dev server) before `tsc --noEmit`
  so `@tanstack/router-plugin/vite` regenerates `src/routeTree.gen.ts`.
- A deliberate exception is marked `// ravand-escape: <reason>`.
- Check: `pnpm ravand check` (from `@bonyad/ravand-mcp`). Scaffold: `pnpm ravand add list|form|dialog|tabs <Feature>`.
- Reference: `node_modules/@bonyad/ravand/dist/llms.txt`, `dist/docs/recipes/*.md` (real demo files),
  `dist/docs/fields.md` (every `field.<Name>`), `dist/docs/staticData.md` (route `staticData`),
  or both MCP servers: `@bonyad/ravand-mcp` (`ravand_get_recipe`, `ravand_get_api`, `ravand_scaffold`,
  `ravand_check`) beside `@bonyad/ui-mcp` for UI components.
- Before a dashboard, report or other data-heavy page, read `dist/docs/page-ideas.md` (or
  `ravand_get_page_ideas`): ideas to choose from, not templates.
- Skills: `ravand-setup`, `ravand-list-page`, `ravand-form`, `ravand-routes`, `ravand-dialogs`,
  `ravand-hotkeys`.
