export const INSTRUCTIONS = `Ravand builds admin panels in any language (RTL or LTR) on TanStack Router, Query, Table and Form with @bonyad/ui (shadcn).

Order of work:
1. ravand_scaffold writes a new panel (kinds: ["panel"]) or the start of a feature (list, form, dialog, tabs). Always pass appDir for a feature: language and routing come from the panel, and the answer has the exact edits of the panel's files (permissions, code routes). Write every file and make every edit it shows.
2. ravand_find with one need per call, in any words ("export csv", «ستون چسبان»). It names the recipe, export or field and the next call, and says so when Ravand has no ready part. If it is not sure, it says that too: don't treat a guess as an answer.
3. ravand_get_recipe({ slug, files: [...] }) for working code (ravand_list_recipes lists the files; skip mock-api with a real API). ravand_get_api({ names: [...] }) for signatures and props: exports, "field.Select", "fields", "staticData", or a module such as "table" for all its exports with their prop names. Never guess a prop. A long answer ends with the exact call for the rest: make it.
4. Before a dashboard, report, detail page, queue or other page with a lot of data: ravand_get_page_ideas, then again with the kind of page. They are ideas, not templates: the user's own design comes first, and pages should not all share one skeleton.
5. ravand_check after editing. After adding a route file, run vite build (or the dev server) before tsc, so src/routeTree.gen.ts is updated. A deliberate exception: // ravand-escape: <reason>.
Components (buttons, cards, dialogs, charts) are on the bonyad-ui server: ui_find_component, ui_get_component, ui_doctor.

Files:
- Routes are thin. A page is modules/<Feature>/Page.tsx exporting <Feature>Page; a child page is modules/<Feature>/modules/<Sub>/Page.tsx exporting <Feature><Sub>Page, singular allowed (modules/Orders/modules/Create/Page.tsx: OrderCreatePage).
- A component is components/<Name>/<Name>.tsx with an index.ts. Import other modules and shared folders with @/…, and files of the same feature with relative paths.
- Only api.ts calls the HTTP client. Mutations carry meta: { successMessage, invalidates }.
- A list keeps its state in the URL: tableSearch, then useTableSearch(route, schema). Use the render prop, never asChild.

On every page, without being asked:
1. Lists, dashboards and record pages use the full width. A page with little on it is centred: <PageLayout width="narrow"> (settings, a short form) or width="wide" (a page-long form). Never your own max-w-*.
2. A long form's buttons: <FormActions sticky>.
3. A list's "new" button is <CreateButton> (@bonyad/ravand/layouts) in PageLayout's actions, so C presses it on a desktop. Menu entries and tabs have staticData.hotkey.
4. A record's page goes to the next and previous row of its list: useRememberList on the list; useRecordPager and <RecordPager> in the page's pager.
5. A mentioned record that has a page links to it. Don't create a page only to link to it.
6. Text that can be cut: <cell.TextCell truncate /> or <Truncate> (@bonyad/ui/truncate).
7. Row actions: actionsColumn<Row>((row) => …) with <RowAction label="…" />, and ConfirmButton with tooltip for a delete.
8. On a phone every menu, select, date picker and dialog becomes a bottom drawer by itself. Use the normal components, and don't swap them with useIsMobile.

Language and money:
- <RavandProvider locale="fa-IR"> sets texts, digits, calendar and direction (default en-US). Languages other than English and Persian pass strings and uiStrings.
- Persian money is in toman. Any other panel that shows money sets currency="USD" (ISO 4217) on RavandProvider, or amounts have no unit. One row's own currency: <cell.MoneyCell currency={…} />.
- Format with useLocale() from @bonyad/ui/locale. In Persian text no digit is Latin.`
