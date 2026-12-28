export const INSTRUCTIONS = `Ravand builds admin panels in any language (RTL or LTR) on TanStack Router, Query, Table and Form with @bonyad/ui (shadcn).

Order of work:
1. Start a new panel, and each feature, with the CLI when you have a shell. In the app's own folder (cd <app folder> first: it writes where the shell stands): npx -y -p @bonyad/ravand-mcp ravand add panel "My shop" --locale fa-IR, then ... ravand add list dialog Customers --title «مشتری‌ها» --item-title «مشتری» (kinds: list; dialog, a short form over the list; form, a form with its own page; tabs, a record's page). It writes every file, edits the panel's own (permissions, routes, mock data) and prints what is left. Don't write those files yourself. Without a shell: ravand_scaffold lists the files and returns their contents on request via \`files: [...]\`. Always pass appDir for a feature.
2. ravand_find with one need per call, in any words ("export csv", «ستون چسبان»). It names the recipe, export or field and the next call, and says so when Ravand has no ready part. If it is not sure, it says that too: don't treat a guess as an answer.
3. ravand_get_recipe({ slug, files: [...] }) for working code (ravand_list_recipes lists the files; skip mock-api with a real API). ravand_get_api({ names: [...] }) for signatures and props: exports, "field.Select", "fields", "staticData", or a module such as "table" for all its exports with their prop names. Never guess a prop. A long answer ends with the exact call for the rest: make it.
4. Before a dashboard, report, detail page, queue or other page with a lot of data: ravand_get_page_ideas, then again with the kind of page. They are ideas, not templates: the user's own design comes first, and pages should not all share one skeleton. Working code: recipes dashboard-page and record-page. Every number on a page is counted from the same rows, also in mock data.
5. Before you finish: vite build (it updates src/routeTree.gen.ts), tsc --noEmit, then ravand_check. A deliberate exception: // ravand-escape: <reason>.
Components (buttons, cards, dialogs, charts) are on the bonyad-ui server: ui_find_component, ui_get_component, ui_doctor. If you don't have those tools, that server did not start: stop and tell the user before you build.

Files:
- Routes are thin. A page is modules/<Feature>/Page.tsx exporting <Feature>Page; a child page is modules/<Feature>/modules/<Sub>/Page.tsx exporting <Feature><Sub>Page, singular allowed (modules/Orders/modules/Create/Page.tsx: OrderCreatePage).
- Every component, from the first one, is two files: components/<Name>/<Name>.tsx and components/<Name>/index.ts (export { <Name> } from './<Name>'). Import other modules and shared folders with @/…, and files of the same feature with relative paths.
- Only api.ts calls the HTTP client. Mutations carry meta: { successMessage, invalidates }.
- A list keeps its state in the URL: tableSearch, then useTableSearch(route, schema). One <table.AppTable> goes around the toolbar, the table and the pagination. Use the render prop, never asChild.

On every page, without being asked:
1. Lists, dashboards and record pages use the full width. A page with little on it is centred: <PageLayout width="narrow"> (settings, search) or width="wide" (a page-long form). Never your own max-w-*.
2. A short form (up to about 6–8 fields) opens in a FormDialog over the list, not on an empty page; forms with 10+ fields belong on a dedicated page (<PageLayout width="wide">). <form.SubmitButton /> always sits in <FormActions>, also in a FormDialog, which has its own Cancel (never pass onCancel or add a second Cancel button inside FormDialog). <FormActions sticky> only for a form taller than the screen. Require only what the API requires.
3. A list's "new" button is <CreateButton> (@bonyad/ravand/layouts) in PageLayout's actions, so C presses it on a desktop. Menu entries and tabs have staticData.hotkey.
4. A table has 5 to 7 one-line columns: <cell.TextCell truncate /> or <Truncate> (@bonyad/ui/truncate) for text that can be cut, 2 or 3 tags and +N. Columns carry meta: { card: 'title' | 'subtitle' | 'badge' } for the phone's cards; the title is the name people say, a code only when the row has no name. meta.cardFullWidth: true gives a wide card value (deposit + rent) the whole row. meta.hideBelow: 'lg' | 'xl' only for truly secondary columns, 'md' or unset for the ones people work with; never on the sorted column or the one the page is about. A search placeholder is 2 or 3 words ("Search tickets...", «جستجو در املاک...»).
5. The record's name or number links to its page, there and wherever it is mentioned, instead of an eye-icon column. Don't create a page only to link to it. Real row actions: actionsColumn<Row>((row) => …) with <RowAction label="…" />, and ConfirmButton with tooltip for a delete.
6. A record's page goes to the next and previous row of its list: useRememberList on the list; useRecordPager and <RecordPager> in the page's pager.
7. A record's page shows each fact once: the status in one place, and it is edited there.
8. On a phone every menu, select, date picker and dialog becomes a bottom drawer by itself. Use the normal components, and don't swap them with useIsMobile.

Language and money:
- <RavandProvider locale="fa-IR"> sets texts, digits, calendar and direction (default en-US). Languages other than English and Persian pass strings and uiStrings.
- Persian money is in toman. Any other panel that shows money sets currency="USD" (ISO 4217) on RavandProvider, or amounts have no unit. One row's own currency: <cell.MoneyCell currency={…} />.
- Format with useLocale() from @bonyad/ui/locale. In Persian text no digit is Latin.`
