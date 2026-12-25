<!-- @bonyad/ravand: copy this block into your panel's AGENTS.md (or reference node_modules/@bonyad/ravand/AGENTS.md). -->

## @bonyad/ravand (admin panel)

- TanStack's API, shadcn's names. Import from module subpaths only:
  `@bonyad/ravand/{app,router,table,form,layouts,dialog}`; components from `@bonyad/ui/<name>`.
- Layout: `src/routes/` (thin route files) + `src/modules/<Feature>/` (`api.ts`, `schemas.ts`,
  `constants.ts`, `types.ts`, `<Role>Page.tsx` exporting `<Feature><Role>Page`,
  `components/<Name>/<Name>.tsx`) + `src/modules/Panel/` (`auth.ts`, `errors.ts`).
- Route files hold only route options: `staticData` (title, icon, permission, menu, tab),
  `beforeLoad`, `validateSearch`, `search.middlewares`, `loader`, `component`.
- Only `api.ts` calls the HTTP client (`queryOptions` / `mutationOptions`); mutations declare
  `meta: { successMessage, invalidates }` instead of try/catch + toast.
- Across modules import with `@/modules/...`; inside a module use relative paths.
- Lists: `tableSearch` (schemas.ts) → `validateSearch` + `tableSearchMiddlewares` (route) →
  `useTableSearch(route, schema)` spread into `useAppTable` (page). Forms: `useAppForm` + `form.AppField` + `field.<Input>`.
  Dialogs: `createModal` + `showModal`, `showConfirm`, `ConfirmButton`, `FormDialog`.
- Language and direction: `RavandProvider` defaults to English (`locale="en-US"`, `dir="ltr"`). Pass
  `locale="fa-IR"` for a Persian RTL panel; pass `locale`, `currency`, `strings`, and `uiStrings`
  for any other language (`dir` defaults to `localeDirection(locale)` and can be set independently).
  Keep `<html lang>` and `<html dir>` in sync.
- Permissions live in route `staticData.permission`; `guard()` runs once on the protected layout.
- Keyboard: TanStack's `useHotkey` (never a raw `keydown` listener), with `meta: { name }` so it
  shows in `?` and `CommandPalette`; reuse `ravandHotkeys` (`create` for "new"); route shortcuts are
  `staticData.hotkey: ['G', 'X']`.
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
