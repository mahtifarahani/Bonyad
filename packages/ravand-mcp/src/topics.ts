// What people ask a panel framework for, and where Ravand answers it. The words of an alias match
// in any order, and `tooling/knowledge/words.mjs` adds their synonyms and the other language.
export interface Topic {
  /** `|`-separated. */
  aliases: string
  /**
   * Best first: a recipe's slug, an export, `field.<Name>`, `page:<slug>`, `staticData`, or
   * `ui:<name>` for a component of @bonyad/ui.
   */
  targets: string[]
  /** Set when Ravand has no ready part for it; `note` then says the way to do it. */
  missing?: string
  /** One or two sentences that save a call. Checked against the source when written. */
  note?: string
}

/** How an app adds a TanStack Table feature Ravand leaves out (`packages/ravand/src/table`). */
const OWN_FEATURE =
  'add the feature to your own `createTableHook({ ...ravandTableOptions, features })`'

export const TOPICS: Topic[] = [
  // No ready part: say so, and how to do it
  {
    missing: 'expandable rows',
    aliases:
      'expandable row|row expand|expand table|table row detail|nested row|sub row|tree table|expand row detail|detail under row|زیرردیف',
    targets: ['ravandTableOptions', 'ravandTableFeatures', 'ui:sheet', 'tabs'],
    note: `\`DataTable\` draws one line per row, with no detail line. Usually better: open the record's page, or a \`sheet\` from a row action. To expand in place, ${OWN_FEATURE} with TanStack Table's \`rowExpandingFeature\`, and draw the rows yourself with \`@bonyad/ui/table\`.`,
  },
  {
    missing: 'CSV or Excel export',
    aliases:
      'export choose row|export|csv|export csv|export table|export list|export excel|download list|download table|download report|pdf export|خروجی گزارش',
    targets: ['DataTableToolbar', 'PageLayout', 'useTableSearch'],
    note: 'A list only holds the page on screen, so export on the server with the same filters (`useTableSearch`) and link to the file. For small data, build a CSV string into a `Blob` in the app. Put the button in `PageLayout`’s `actions`.',
  },
  {
    missing: 'totals row in DataTable',
    aliases:
      'total|table footer|table total|column total|footer total|table sum|total row|sum row|column sum|summary row|table summary',
    targets: ['ui:table', 'MoneyCell', 'useRavandStrings'],
    note: '`DataTable` does not draw a column’s `footer`. Draw a small table with `TableFooter` of `@bonyad/ui/table`, or show the totals above the list. In a paged list the server must send them: the page holds only its own rows.',
  },
  {
    missing: 'pinned columns',
    aliases:
      'pin column|column pin|pin table|freeze column|fix column|first column pin|sticky header|pin table header',
    targets: ['actionsColumn', 'ravandTableOptions', 'ui:table'],
    note: `Only the row-actions column (\`actionsColumn\`) sticks to the inline end. For others, ${OWN_FEATURE} with TanStack Table's \`columnPinningFeature\`, and draw the table yourself with \`@bonyad/ui/table\` and \`sticky\` cells.`,
  },
  {
    missing: 'resizable or reorderable columns',
    aliases:
      'resize column|column resize|column width|reorder column|column order|drag column|move column',
    targets: ['ravandTableOptions', 'DataTableViewOptions'],
    note: `\`DataTable\` has neither; its Columns menu (\`DataTableViewOptions\`) shows and hides columns. ${OWN_FEATURE[0]!.toUpperCase()}${OWN_FEATURE.slice(1)} and draw the table yourself with \`@bonyad/ui/table\`.`,
  },
  {
    missing: 'drag to reorder rows',
    aliases:
      'reorder row|drag row|reorder|drag list|sort by drag|drag and drop',
    targets: ['RowAction', 'actionsColumn'],
    note: 'It needs a drag-and-drop library. Without one, use "move up" and "move down" row actions.',
  },
  {
    missing: 'grouped rows',
    aliases:
      'group row|row group|group table|group by column|group by category|group row by|group list',
    targets: ['ravandTableOptions', 'ui:table', 'tableSearch'],
    note: 'Often a filter or tabs per group is enough. Otherwise draw the groups yourself with `@bonyad/ui/table`.',
  },
  {
    missing: 'infinite scroll or virtual rows',
    aliases:
      'infinite scroll|infinite list|load more|virtual list|virtual table|virtual scroll|virtual row|lazy load|lazy load row|thousand row|thousand record|huge list|big data|10000 row|1000 row|large table',
    targets: ['cursor-list', 'offset-list', 'DataTablePagination'],
    note: 'Ravand lists are paged on the server, so a long list stays fast; a cursor list has next and previous. For a “load more” button pass TanStack Query’s `useInfiniteQuery` result to `<table.DataTablePagination loadMore={query} />`. Virtual rows need your own markup.',
  },
  {
    missing: 'kanban board',
    aliases: 'kanban|board|kanban board|task board|board view|drag card',
    targets: ['page:board-schedule-and-map', 'showConfirm', 'ui:card'],
    note: 'Build the columns from `card` and `badge`, with the filters still in `tableSearch`; dragging needs a drag-and-drop library.',
  },
  {
    missing: 'scheduler or map',
    aliases:
      'scheduler|schedule|day view|daily view|daily schedule|day schedule|weekly schedule|week calendar|event calendar|gantt|map|resource calendar|shift plan',
    targets: ['page:board-schedule-and-map', 'ui:calendar', 'ui:table'],
    note: 'Use a library for it inside `PageLayout`, or build a day view from `@bonyad/ui/calendar` and `@bonyad/ui/card` / `@bonyad/ui/table`.',
  },
  {
    missing: 'login page',
    aliases:
      'login|login page|login form|sign in page|forgot password|reset password|register|register page',
    targets: [
      'guard',
      'setup',
      'useAppForm',
      'field.PasswordInput',
      'field.InputOTP',
    ],
    note: '`guard()` sends a signed-out user to `auth.loginPath?redirect=…`; the page is yours: a route outside the protected layout, with `useAppForm` and `field.PasswordInput`.',
  },
  {
    missing: 'nested submenu entries',
    aliases: 'submenu|sub menu|nested menu|multi level menu|زیرمنو|زیر منو',
    targets: ['useMenu', 'MainLayout', 'TabLayout', 'ui:sidebar'],
    note: '`MainLayout` supports flat sections with `staticData.menu.group`, not nested submenus. Put child pages in tabs (`TabLayout`), or build your own shell from `useMenu` and `@bonyad/ui/sidebar`.',
  },
  {
    missing: 'counter on a menu entry',
    aliases: 'menu badge|menu count|sidebar badge|sidebar count|unread menu',
    targets: ['useMenu', 'staticData', 'ui:sidebar'],
    note: 'Only tabs take one: `staticData.tab.badge`. For the sidebar, build your own shell from `useMenu`.',
  },
  {
    missing: 'notification center',
    aliases:
      'bell|notification menu|notification panel|unread notification|notification page',
    targets: ['MainLayout', 'ui:popover', 'ui:badge'],
    note: 'Pass your own button (a `popover` with a `badge`) in `MainLayout`’s `toolbar`. Toasts are ready: `meta.successMessage`.',
  },
  {
    missing: 'user menu',
    aliases:
      'user menu|account menu|profile menu|avatar menu|header menu|header toolbar|top bar',
    targets: ['MainLayout', 'ui:dropdown-menu', 'ui:avatar'],
    note: 'A scaffolded panel has one: `modules/Panel/components/UserMenu`. In your own, pass it in `MainLayout`’s `toolbar` (header) or `brand` (top of the sidebar).',
  },
  {
    aliases:
      'workspace switcher|project switcher|branch switcher|tenant switcher|workspace switch|project switch|branch switch|tenant switch|change workspace|change project|change branch|change tenant|choose workspace|choose project|choose branch|choose tenant|retainSearchParams|retain search params|global workspace|global project|url every page|param every page|keep workspace url|keep project url',
    targets: ['workspace-switcher', 'MainLayout', 'setup', 'ui:select'],
    note: 'Declare the param in `validateSearch` on `routes/(app)/__layout.tsx` with `search: { middlewares: [retainSearchParams(["workspace"])] }`, then read it with `useWorkspace()` in your queries. See the `workspace-switcher` recipe.',
  },
  {
    missing: 'live updates',
    aliases:
      'realtime|real time|live update|websocket|socket|polling|auto refresh|refresh every|server sent events|بروزرسانی خودکار|لحظه ای',
    targets: ['createQueryClient', 'offset-list'],
    note: 'It is TanStack Query: `refetchInterval` in the `queryOptions` of `api.ts`, or `queryClient.invalidateQueries` when a socket message comes.',
  },
  {
    missing: 'optimistic updates',
    aliases: 'optimistic|optimistic update|rollback',
    targets: ['createQueryClient', 'RavandMutationMeta'],
    note: 'It is TanStack Query: `onMutate` and `onError` in the `mutationOptions` of `api.ts`. `meta.invalidates` already refreshes the lists.',
  },
  {
    missing: 'saving a draft by itself',
    aliases: 'autosave|draft|draft form|save form locally|autosave form',
    targets: ['useLeaveGuard', 'useAppForm'],
    note: 'Use TanStack Form’s `listeners` with `onChangeDebounceMs` to save. `useLeaveGuard` warns about unsaved changes.',
  },
  {
    missing: 'file or image viewer',
    aliases:
      'file viewer|image viewer|image preview|pdf viewer|print|print page|print invoice',
    targets: ['createModal', 'ui:dialog'],
    note: 'Open your own dialog with `showModal`. To print, call `window.print()` and hide the rest with `print:hidden`.',
  },

  // Lists
  {
    aliases:
      'manage page|manage list|list|table|data table|list page|list pagination|table with pagination and filter|create list|create list page|new list|crud|crud page|index page|table page|resource list|server side table|admin table|record list|filter list',
    targets: [
      'offset-list',
      'useAppTable',
      'useTableSearch',
      'tableSearch',
      'DataTable',
      'cursor-list',
      'page:list',
    ],
    note: 'Start with `ravand_scaffold({ feature, kinds: ["list"] })`.',
  },
  {
    aliases:
      'filter|filter bar|table filter|filter toolbar|filter url|url filter|filter in url|list state url|url state|keep filter|keep filter after refresh|share filter link|date filter|status filter|filter panel|advanced filter|search list|search table|search box list|clear filter|url',
    targets: [
      'offset-list',
      'tableSearch',
      'useTableSearch',
      'DataTableToolbar',
      'tableSearchMiddlewares',
      'dateRange',
      'cursor-list',
    ],
    note: 'Each filter is a zod key in `tableSearch`; `DataTableToolbar` draws it and the URL keeps it.',
  },
  {
    aliases:
      'date range filter|filter between date|filter by date range|daterange',
    targets: [
      'dateRange',
      'parseDateRange',
      'field.DateRangePicker',
      'offset-list',
    ],
  },
  {
    aliases:
      'pagination|page size|rows per page|offset pagination|table pagination|nextprevious page|nextprevious list|next page list',
    targets: [
      'DataTablePagination',
      'offset-list',
      'cursor-list',
      'useTableSearch',
      'useAppTable',
    ],
  },
  {
    aliases:
      'cursor|cursor pagination|cursor list|keyset|next cursor|log list|pagination without total',
    targets: ['cursor-list', 'DataTablePagination', 'tableSearch'],
  },
  {
    aliases:
      'sort|sort table|sort column|column sort|sortable column|sort list|default sort',
    targets: [
      'tableSearch',
      'DataTableColumnHeader',
      'offset-list',
      'useTableSearch',
      'useAppTable',
    ],
    note: 'List the column ids in `tableSearch`’s `sort`; `DataTable` then adds the sort menu to those plain string headers.',
  },
  {
    aliases:
      'hide column|show hide column|show column|column menu|column visibility|choose column|toggle column',
    targets: ['DataTableViewOptions', 'DataTableToolbar'],
  },
  {
    aliases:
      'column meta|hideBelow|responsive column|hide column|cardFullWidth|full width card|column align|meta align|align end|right align number',
    targets: ['RavandColumnMeta', 'DataTable'],
    note: 'Column `meta` sets phone card slots (`card`), full-width phone values (`cardFullWidth`), responsive hiding (`hideBelow`), and end alignment (`align: "end"`).',
  },
  {
    aliases:
      'saved view|saved filter|list tab|status tab|tab above list|tab filter|quick filter|preset filter|نمای ذخیره شده',
    targets: ['page:list', 'tableSearch', 'offset-list', 'ui:tabs'],
    note: 'Keep the open view as a key of `tableSearch` with `.meta({ hidden: true })`, so the toolbar does not draw it.',
  },
  {
    aliases:
      'bulk|bulk action|bulk delete|choose row|row selection|choose multi row|checkbox row|table checkbox|choose all|checkbox column|delete multiple|selected rows|action choose row',
    targets: [
      'bulk-and-row-actions',
      'selectColumn',
      'DataTableSelectionBar',
      'ConfirmButton',
    ],
    note: 'Add `selectColumn<Row>()` to columns, then `<table.DataTableSelectionBar>{(rows, clear) => …}</table.DataTableSelectionBar>` inside `<table.AppTable>`: `children` is a function receiving the raw `TData[]` rows and `clear`.',
  },
  {
    aliases:
      'row action|action column|button column|table action|row button|row menu|edit button row|delete button row|three dots row|threedots|table row menu|delete row',
    targets: [
      'actionsColumn',
      'RowAction',
      'bulk-and-row-actions',
      'RowActions',
      'ConfirmButton',
    ],
  },
  {
    aliases:
      'confirm button|confirm before cancel|confirm cancel|ask before cancel|delete|delete record|delete item|delete confirm|confirm before delete|confirm delete|are you sure delete|dangerous action',
    targets: ['ConfirmButton', 'showConfirm', 'bulk-and-row-actions'],
  },
  {
    aliases:
      'quick edit|quick edit list|edit price list|edit cell|editable cell|editable table|inline edit|edit table cell|edit in table|edit row in place|inline table edit|switch in table|spreadsheet edit|click edit|double click edit|edit row in table|edit directly in table',
    missing: 'editable cells',
    targets: [
      'useAppTable',
      'useCellContext',
      'createQueryClient',
      'FormDialog',
    ],
    note: 'A cell renders anything: put an `Input` or `Switch` in the column’s `cell` and save with a mutation (`meta.invalidates` refreshes the list). For more than one value, open a `FormDialog` from a row action.',
  },
  {
    aliases:
      'custom cell|cell component|own cell|column definition|define column|table column|format cell|cell',
    targets: [
      'createAppColumnHelper',
      'useAppTable',
      'TextCell',
      'ravandTableOptions',
      'useCellContext',
    ],
    note: 'Ready cells: `cell.TextCell`, `NumberCell`, `MoneyCell`, `DateCell`, `StatusCell`, `BooleanCell`, `LtrCell`.',
  },
  {
    aliases:
      'status cell|status badge|status column|status tag|colored status|status color',
    targets: ['StatusCell', 'ui:badge'],
  },
  {
    aliases:
      'date in table|date column|jalali date column|jalali date table|date cell|format date|show date|datetime cell|relative date',
    targets: ['DateCell', 'useRavandStrings'],
  },
  {
    aliases:
      'money column|money cell|price column|show price|show money|amount column',
    targets: ['MoneyCell', 'RavandProvider', 'useRavandStrings'],
  },
  {
    aliases: 'number column|number cell|show number',
    targets: ['NumberCell', 'useRavandStrings'],
  },
  {
    aliases:
      'yes no column|yesno|yesno cell|boolean cell|boolean column|true false',
    targets: ['BooleanCell'],
  },
  {
    aliases:
      'code left to right|order code|phone number column|code column|email column|ltr cell|ltr text in rtl|tracking code|phone number cell|phone column|mobile number column|national id column|persian digits column',
    targets: ['LtrCell'],
    note: "`<cell.LtrCell />` keeps the text as it is; `<cell.LtrCell digits />` shows a phone number or national ID in the panel's own digits.",
  },
  {
    aliases:
      'long text cell|cut text|truncate cell|text cell|ellipsis table|long text table',
    targets: ['TextCell', 'ui:truncate'],
  },
  {
    aliases:
      'card list|table card mobile|mobile table|table phone|card view|responsive table|table on mobile|grid view|product grid',
    targets: ['DataTable', 'page:phone'],
    note: '`DataTable` turns into cards below 768px by itself; `layout="cards"` and `renderCard` do it everywhere, and `meta.card` places a column on the card.',
  },
  {
    aliases:
      'open row|row click|click row|click row open detail|row link|open record|link to detail',
    targets: ['offset-list', 'DataTable', 'tabs'],
    note: 'There is no row click: put a `Link` in the first cell. `Enter` on a focused row (`J` / `K`) opens that link.',
  },
  {
    aliases:
      'client side table|local data table|static table|small table|table without server|simple table|table without pagination',
    targets: ['ui:table', 'useAppTable', 'ravandTableOptions'],
    note: 'Ravand tables sort and page on the server. For a short fixed list, `@bonyad/ui/table` is enough.',
  },
  {
    aliases:
      'nextprevious|nextprevious record|nextprevious row|record navigation|record pager|next record|next row|next item|next order|move between records',
    targets: [
      'useRecordPager',
      'RecordPager',
      'useRememberList',
      'clearRememberedLists',
    ],
  },

  {
    aliases:
      'remember filter|remember list|remember search|back to list|back to list with filter|filter after back',
    targets: ['useRememberList', 'tableSearchMiddlewares', 'useRecordPager'],
    note: 'The filters are in the URL, so the browser’s Back keeps them; `useRememberList` keeps them for the breadcrumb’s link to the list and the record’s next / previous buttons.',
  },
  {
    aliases:
      'link cell|link in cell|link in table|table link|link column|name link|name link page',
    targets: ['offset-list', 'createAppColumnHelper', 'actionsColumn'],
    note: 'Render TanStack Router’s `Link` in the column’s `cell`; see `columns.tsx`.',
  },

  {
    aliases:
      'create button|new button|add button|new record button|button above list|create shortcut|create key|key c|press c create|create button shortcut|new order button|create link',
    targets: [
      'CreateButton',
      'ravandHotkeys',
      'PageLayout',
      'keyboard-shortcuts',
    ],
    note: 'Every list’s "new" button is a `CreateButton` in `PageLayout`’s `actions`: `C` presses it on a desktop.',
  },

  // Forms
  {
    aliases:
      'form|form page|create form|create page|edit form|edit page|new record|add record|add item|create record|save form|save|form in page|form example',
    targets: [
      'form',
      'useAppForm',
      'Form',
      'FormActions',
      'fields',
      'SubmitButton',
    ],
    note: 'Start with `ravand_scaffold({ feature, kinds: ["form"] })`.',
  },
  {
    aliases:
      'field|form field|field binding|input|form input|bound input|all fields',
    targets: ['fields', 'useAppForm', 'form', 'Form', 'FormActions'],
  },
  {
    aliases:
      'dialog form|form in dialog|add item dialog|create record dialog|popup form|create in dialog|edit in dialog|modal form|form modal|drawer form|quick add',
    targets: ['FormDialog', 'form', 'createModal', 'showModal'],
    note: '`ravand_scaffold({ feature, kinds: ["dialog"] })` writes one.',
  },
  {
    aliases:
      'validation|form validation|required field|zod schema|validation message|field error|error under field|async validation|check unique',
    targets: ['form', 'useAppForm', 'useFieldError', 'Form'],
    note: 'A zod schema in `useAppForm({ validators: { onChange: schema } })`; every field shows its own error.',
  },
  {
    aliases:
      'server error field|server error form|field error from server|server validation|backend validation|api error field|error field|422|map server error|form error server|validation message server|server validation message|api error form|error return api|error return server|show server error|show api error|server reject field|reject field|error next input server|422 field|422 form|taken|taken field|duplicate value',
    targets: ['ErrorsAdapter', 'Form', 'setup', 'form', 'useErrors'],
    note: "`toFieldErrors` in `modules/Panel/errors.ts` returns `{ 'items[0].qty': 'message' }`; `Form` puts each on its field. In `onSubmit`, `await mutateAsync(…)` so `Form` gets the error.",
  },
  {
    aliases:
      'array field|field array|array|repeat row form|repeat field|repeatable|line item|line items|dynamic row|dynamic field|add row form|add remove row|add item form|invoice line|order line|multiple rows form|multi row form|multi line form|multi product form|multi item form|multi product order|dynamic item|dynamic line|form dynamic row|row number form|plusminus row form|change row form|create row order|create line order|create product order|create row invoice|multi row invoice|multi line invoice|multi item invoice|multi product invoice|row invoice|create item invoice|create product invoice|addmore item|addmore line|addmore row|addmore product|invoice form|item form dynamic|dynamic number item|dynamic number row|dynamic number line|multi phone number|multi value form|list of inputs|dynamic list|dynamic list form|repeat|اقلام',
    targets: ['form', 'withForm', 'useAppForm', 'withFieldGroup'],
    note: 'TanStack Form’s array field: `<form.AppField name="items" mode="array">`, then `items.pushValue` and `items.removeValue`. See `OrderItems.tsx` in the `form` recipe.',
  },
  {
    aliases:
      'stepbystep|stepbystep form|step form|form step|stepper form|onboarding form|form with several page',
    targets: ['stepped-form', 'form', 'ui:stepper', 'useAppForm'],
    note: 'One `useAppForm` and one schema for all steps; «next» checks only the open step’s fields.',
  },
  {
    aliases:
      'dependent|dependent field|dependent dropdown|field depends on another|city depends on province|conditional field|show field when|hide field|field depends on field|dependent select|listen to field|computed field|field listener',
    targets: ['form', 'useAppForm', 'field.AsyncCombobox'],
    note: 'It is TanStack Form’s: `<form.Subscribe selector={…}>` to show or hide, `listeners: { onChange }` to change another field.',
  },
  {
    aliases:
      'lose change|lose form|lose data|lose type|lose write|lose form data|unsaved form leave|warn unsaved form|unsaved form warning|unsaved form close|fill form leave|fill form disappear|leave save|leave page save|exit without save|leave guard|unsaved|unsaved form|confirm leave|confirm leave unsaved|warn before leave|leave page warning|leave form|unsaved warning|discard changes|block navigation',
    targets: ['useLeaveGuard', 'form'],
  },
  {
    aliases:
      'field row|fields side by side|fields in one row|button beside field|button next to input|align fields|error moves fields|error breaks row|line items row',
    targets: ['FieldRow', 'form'],
    note: '`<FieldRow>` keeps the controls on one line when a field shows its error.',
  },
  {
    aliases:
      'split form|large form|long form|reuse fields|field group|form section|form part|sticky form buttons|sticky button|save bar',
    targets: ['FormActions', 'withForm', 'withFieldGroup', 'form'],
    note: '`<FormActions sticky>` keeps the buttons of a long form in view.',
  },
  {
    aliases:
      'custom input|custom input form|custom field|own field|create field|field component|add field type|extend form|field frame',
    targets: ['useFieldProps', 'FieldFrame', 'ravandForm', 'useFieldContext'],
  },
  {
    aliases:
      'submit|submit button|save button|disable button while saving|submitting state',
    targets: ['SubmitButton', 'FormActions', 'Form'],
  },
  {
    aliases:
      'combobox api|combobox server|choose from server|server search select|async select|remote select|search on server field|choose customer|choose from api|load option from server|relation field|foreign key|choose user|lookup field',
    targets: ['field.AsyncCombobox', 'field.Combobox'],
  },
  {
    aliases:
      'upload|upload file|upload image|attachment|file field|image field|loading file|loading image|dropzone',
    targets: ['field.FileDropzone', 'FileDropzoneField', 'ui:image-cropper'],
  },
  {
    aliases:
      'date field|date picker|birthday|jalali|jalali date|date|calendar field',
    targets: [
      'field.DatePicker',
      'field.DateRangePicker',
      'field.DateInput',
      'DateCell',
      'dateRange',
    ],
  },
  {
    aliases: 'money|money field|currency|toman|format money|usd|dollar',
    targets: ['field.MoneyInput', 'MoneyCell', 'RavandProvider'],
    note: 'Outside Persian, set `currency="USD"` (ISO 4217) on `RavandProvider`.',
  },

  // Dialogs and messages
  {
    aliases:
      'dialog|open dialog|modal|open modal|dialog from code|global dialog|dialog result|popup',
    targets: [
      'createModal',
      'showModal',
      'FormDialog',
      'useModal',
      'modalDialogProps',
      'showConfirm',
    ],
  },
  {
    aliases:
      'confirm|confirm dialog|ask before action|confirm action|yesno question|yesno dialog',
    targets: ['showConfirm', 'ConfirmButton', 'createModal'],
    note: '`ConfirmButton` asks, then runs an async action; `showConfirm` only answers `true` or `false`.',
  },
  {
    aliases: 'close dialog|hide modal|close modal|dialog close after save',
    targets: ['useModal', 'hideModal', 'showModal'],
  },
  {
    aliases:
      'toast|notification|success message|message after save|message|success toast|error toast|saved message',
    targets: ['createQueryClient', 'RavandMutationMeta'],
    note: 'Put `meta: { successMessage }` on the mutation; errors are toasted by themselves.',
  },
  {
    aliases:
      'refresh list|refresh table|refresh after delete|refresh table after delete|refresh list after save|refresh after save|invalidate|invalidate query|refetch|update list after create|mutation|save to api|post request|cache|query client',
    targets: ['RavandMutationMeta', 'createQueryClient', 'form'],
    note: '`meta: { successMessage, invalidates: [queryKey] }` on the mutation.',
  },
  {
    aliases:
      'http client|fetch|axios|api client|api call|call api|request|backend|connect api|connect backend|real api|bearer token|auth header|base url|rest api|load data|data fetching|loader',
    targets: ['setup', 'createQueryClient', 'offset-list'],
    note: '`modules/API/client.ts` is the HTTP client (its `request` is yours to change), and each feature’s `api.ts` is the only file that calls it.',
  },
  {
    aliases:
      'error|error message|server error|backend error|handle error|api error|error adapter|translate error',
    targets: [
      'ErrorsAdapter',
      'ErrorPage',
      'MainLayoutError',
      'useErrors',
      'markErrorHandled',
      'setup',
    ],
    note: '`modules/Panel/errors.ts` is the only file that knows the backend’s error format.',
  },
  {
    aliases:
      'error page|page error|error boundary|route error|500|retry|page crash',
    targets: ['ErrorPage', 'MainLayoutError', 'setup'],
  },
  {
    aliases: 'notfound|notfound page|404 page',
    targets: ['NotFoundPage', 'setup'],
  },
  {
    aliases:
      'loading|loading page|page loading|pending|loading state|route loading|loading skeleton|loading table',
    targets: [
      'PendingPage',
      'DataTable',
      'ui:skeleton',
      'page:states-and-numbers',
    ],
  },
  {
    aliases: 'empty|empty state|empty list|empty table|empty message',
    targets: ['DataTable', 'page:states-and-numbers', 'ui:empty'],
    note: '`DataTable` has its own empty state: pass `emptyTitle`.',
  },

  // Routes, menu, access
  {
    aliases:
      'permission|access|admin|admin page|only admin|admin only|hide menu|hide menu item|hide menu user|permission page|page permission|role permission|role|access control|protect page|protect route|route guard|private route|protected route|hide button permission|hide menu permission|user permission|choose who can|only admin page|only user page|only user see|only role|only user|only admin open|restrict user|only enter page|restrict role|restrict access|restrict user page|page role|role see|role see page|user see page|hide page|hide page user|admin see',
    targets: ['guard', 'staticData', 'useCan', 'denied', 'AccessDeniedError'],
    note: '`staticData.permission` on the route, `guard()` once on the protected layout, `useCan()` for buttons and columns.',
  },
  {
    aliases:
      'access denied|denied|403|forbidden|not allowed|no access page|دسترسی ندارید',
    targets: ['denied', 'ErrorPage', 'MainLayoutError', 'AccessDeniedError'],
  },
  {
    aliases:
      'authentication|auth|session|logout|token|current user|login user|who is logged in|redirect to login|signed in|refresh token|in memory token|احراز هویت',
    targets: ['real-api', 'guard', 'setup', 'useCan', 'clearRememberedLists'],
    note: 'Keep access tokens in memory in `modules/Auth/session.ts` (`real-api` recipe) with `wireSession()` for single-flight 401 refresh and `guard({ ready: restoreSession })` on `routes/(app)/__layout.tsx`.',
  },
  {
    aliases:
      'route|route file|new page|add page|add route|new route|thin route|page title|route metadata|route config|static data|document title|page icon|file route|file based routing',
    targets: ['staticData', 'setup', 'offset-list', 'PageLayout'],
    note: '`ravand_scaffold` writes a feature’s routes; `staticData` sets the title, icon, menu, tab and permission.',
  },
  {
    aliases:
      'code based routing|code routing|code route|route without file|routing without files|createRoute|no file route|manual route',
    targets: ['staticData', 'guard', 'setup'],
    note: 'Everything works with TanStack Router’s `createRoute` too; only the files differ. `ravand_scaffold({ …, routing: "code" })` writes that version of a feature.',
  },
  {
    aliases:
      'menu|menu item|sidebar item|add sidebar|add to menu|sidebar menu|menu order|menu icon|navigation|main menu|menu link|nav|menu group|group menu|menu section|menu heading|sidebar group|sidebar section|گروه منو|دسته بندی منو',
    targets: [
      'staticData',
      'useMenu',
      'MainLayout',
      'CommandPalette',
      'useBreadcrumbs',
    ],
    note: 'A route with `staticData.menu` is in the menu; `menu.order` sorts it and `menu.group` puts it under a section heading in the sidebar, mobile drawer and `CommandPalette`.',
  },
  {
    aliases: 'breadcrumb|page path|record name in breadcrumb|dynamic title',
    targets: ['useBreadcrumbs', 'PageLayout', 'staticData', 'tabs'],
  },
  {
    aliases:
      'tab|tabbed page|tab page|record tab|tab route|tab with url|tab layout|detail tab|tab count|tab badge',
    targets: ['tabs', 'TabLayout', 'staticData'],
  },
  {
    aliases:
      'layout|page layout|page header|page title and buttons|page action|header button|page width|narrow page|page description|back button|center page|full width page',
    targets: ['PageLayout', 'TabLayout', 'MainLayout', 'page:start-here'],
  },
  {
    aliases:
      'sidebar|collapse menu|collapse sidebar menu|panel shell|app shell|admin layout|main layout|panel layout|app layout|panel header|collapse sidebar|sidebar width',
    targets: ['MainLayout', 'setup', 'useMenu'],
  },
  {
    aliases:
      'bottom navigation|bottom menu|bottom bar|mobile menu|mobile navigation|bottom tab|menu phone|bottom bar phone|phone menu bottom',
    targets: ['MainLayout', 'staticData', 'useMenu'],
    note: '`<MainLayout bottomNavigation>`.',
  },
  {
    aliases:
      'start|start panel|new panel|create panel|setup|setup panel|install|empty project|starter|template|boilerplate|scaffold|quick start|from scratch|project structure|folder structure|شروع پروژه',
    targets: ['setup', 'RavandProvider', 'createQueryClient', 'mock-api'],
    note: '`ravand_scaffold({ kinds: ["panel"], locale })` returns a whole starter panel.',
  },

  // Panel-wide
  {
    aliases:
      'gregorian|gregorian calendar|locale calendar|gregorian date|change calendar|hijri|hijri calendar|islamic calendar|hijri date|jalali calendar|jalali calendar panel|calendar system|gregorian instead of jalali|latin digits|digits of locale|numbering system|تقویم میلادی|تقویم شمسی|تقویم قمری|تاریخ میلادی|تاریخ قمری',
    targets: ['RavandProvider', 'ui:locale', 'field.DatePicker', 'DateCell'],
    note: "`<RavandProvider locale>` chooses it for the pickers, cells and formatters together: `fa-IR` is Jalali, `th-TH` Buddhist, and the others Gregorian, `ar-SA` too (Hijri can't be shown and becomes Gregorian). For another one say it in the tag: `fa-IR-u-ca-gregory` is Persian with Gregorian dates, and `-nu-latn` gives Latin digits (`ar-SA-u-nu-latn`). The values stay ISO dates.",
  },
  {
    aliases:
      'format number|format date|format money outside table|format value|persian digits|own component text',
    targets: ['useRavandStrings', 'NumberCell', 'DateCell', 'MoneyCell'],
    note: '`useRavandStrings()` (or `useLocale()` of `@bonyad/ui/locale`) has `formatNumber`, `formatMoney` and `formatDate`.',
  },
  {
    aliases:
      'language|locale|change language|language switch|switch language|multi language|translation|direction|rtl panel|english panel|persian panel|persian english|translate panel|own text|ui strings|other language|date format|number format|arabic|language menu',
    targets: [
      'RavandProvider',
      'createRavandStrings',
      'useRavandStrings',
      'enRavandStrings',
      'faRavandStrings',
    ],
    note: 'Keep the locale in state and pass it: `<RavandProvider locale={locale}>`. English and Persian texts are built in; others pass `strings` and `uiStrings`. Also set `<html lang dir>`.',
  },
  {
    aliases:
      'theme|darkmode|dark mode toggle|light mode|theme switch|change theme|brand color',
    targets: ['ThemeToggle', 'useTheme', 'RavandProvider'],
  },
  {
    aliases:
      'shortcut|keyboard|keyboard navigation|key|shortcut list|shortcut help|register shortcut|page shortcut|press key',
    targets: [
      'keyboard-shortcuts',
      'ravandHotkeys',
      'HotkeyKbd',
      'useShortcuts',
      'useRouteHotkeys',
      'CommandPalette',
    ],
  },
  {
    aliases:
      'commandpalette|search page|go to page|search panel|find page|jump to page|search all',
    targets: ['CommandPalette', 'keyboard-shortcuts', 'useShortcuts'],
  },
  {
    aliases:
      'mock|mock api|mock data|msw|fake backend|fake api|no backend|without backend|test data|sample data|demo data|prototype without server|seed data',
    targets: ['mock-api', 'setup'],
  },

  // Pages
  {
    aliases: 'page idea|page design|design page|design|ui ux|ux|چیدمان|طراحی',
    targets: ['page:start-here'],
  },
  {
    aliases:
      'dashboard|overview|overview page|home page|first page|home|kpi|monitoring|stat card|statistic page|صفحه اصلی|مانیتورینگ',
    targets: [
      'dashboard-page',
      'page:dashboard',
      'ui:chart',
      'page:states-and-numbers',
      'ui:card',
    ],
  },
  {
    aliases: 'report|report page|analytics|statistic|sales report|تحلیل',
    targets: ['page:report', 'page:states-and-numbers', 'ui:chart'],
  },
  {
    aliases:
      'detail page|detail|record page|profile page|activity timeline|show record|record detail|پرونده',
    targets: [
      'tabs',
      'record-page',
      'page:detail',
      'TabLayout',
      'PageLayout',
      'useRecordPager',
    ],
  },
  {
    aliases:
      'masterdetail|masterdetail inbox|inbox|list beside detail|list detail|two column page|side by side list|email layout|three pane|split page|work queue|queue|approval|approval page|review page|approve reject|ticket|support ticket|review request|تیکت|صندوق',
    targets: ['work-queue', 'page:work-queue', 'ui:resizable'],
  },
  {
    aliases: 'board page|kanban page|schedule page|map page',
    targets: ['page:board-schedule-and-map'],
  },
  {
    aliases:
      'second menu|settings menu|settings sidebar|settings nav|settings navigation|vertical tab|vertical tabs|vertical menu|vertical nav|sub menu settings|section menu|inner menu|settings with menu|منوی دوم|منوی تنظیمات|سایدبار تنظیمات|منوی عمودی|تب عمودی',
    targets: ['settings-with-menu', 'TabLayout', 'page:settings', 'tabs'],
    note: 'Use `<TabLayout orientation="vertical">` with `staticData: { title, permission, tab: { order, group } }` on child routes: start-aligned grouped links on desktop and a bottom-drawer `Select` on phones. See the `settings-with-menu` recipe.',
  },
  {
    aliases: 'settings|settings page|settings form|profile settings',
    targets: ['page:settings', 'settings-with-menu', 'TabLayout', 'form'],
  },
  {
    aliases:
      'phone|phone layout|phone page|mobile layout|responsive|responsive page',
    targets: ['page:phone', 'DataTable', 'MainLayout'],
  },
]
