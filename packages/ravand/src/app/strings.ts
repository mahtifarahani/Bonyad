'use client'

import { createContext } from 'react'

import {
  createFormatters,
  type DateValue,
  type Formatters,
  resolveLocale,
} from '@bonyad/ui/lib/locale'

/** A date Ravand can format: an ISO date (`yyyy-MM-dd`, read as local), a `Date` or a timestamp. */
export type RavandDateValue = DateValue

/**
 * Every text Ravand renders itself (labels, screen-reader names, empty states, page titles) and
 * how it writes numbers, money and dates. `RavandProvider` picks them from its `locale`: Persian
 * and English texts come with Ravand, another language passes its own in `strings` (a missing one is
 * English), and numbers and dates are always the locale's. The reading direction changes none of it.
 *
 * @example
 * <RavandProvider locale="en-US" strings={{ emptyList: 'No orders yet' }}>
 *   <Outlet />
 * </RavandProvider>
 */
export interface RavandStrings {
  // Numbers and dates
  /** A number with the locale's digits and separators: `۱٬۲۵۰` / `1,250`. */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  /**
   * An amount with `unit` (a text suffix) or the panel's `currency` (`$1,250,000.00` when
   * `currency="USD"` is set on `RavandProvider`; `۱٬۲۵۰٬۰۰۰ تومان` in Persian). Without `currency`
   * or `unit`, non-Persian locales format a bare number.
   */
  formatMoney: (value: number, unit?: string) => string
  /** A date: Jalali `۱۰ آذر ۱۴۰۵` / Gregorian `Dec 1, 2026`. */
  formatDate: (
    value: RavandDateValue,
    options?: Intl.DateTimeFormatOptions,
  ) => string

  // Shared
  cancel: string
  confirm: string
  save: string
  retry: string
  yes: string
  no: string
  /** Placeholder of a select or combobox with nothing picked. */
  selectPlaceholder: string
  /** A searchable list that matches nothing. */
  noMatches: string
  /** The default errors adapter's message when an error has none. */
  unknownError: string

  // Router pages
  accessDeniedTitle: string
  accessDeniedDescription: string
  errorTitle: string
  notFoundTitle: string
  notFoundDescription: string
  /** `PendingPage`'s spinner. */
  pageLoading: string

  // Layouts
  /** `MainLayout`'s sidebar landmark. */
  mainMenu: string
  /** `MainLayout`'s mobile bottom navigation landmark. */
  bottomNavigation: string
  /** Overflow button in `MainLayout`'s mobile bottom navigation that opens the menu drawer. */
  moreMenu: string
  /** `TabLayout`'s tab list. */
  pageSections: string
  /** `RecordPager`'s landmark label. */
  recordNavigation: string
  /** `RecordPager`'s counter: `۳ از ۹۴` / `3 of 94`. */
  recordOf: (index: number, total: number) => string
  /** `RecordPager`'s next record button and shortcut label. */
  nextRecord: (record?: string) => string
  /** `RecordPager`'s previous record button and shortcut label. */
  previousRecord: (record?: string) => string

  // Tables
  /** `DataTable` with no rows and no filters. */
  emptyList: string
  listLoadFailed: string
  noResultsTitle: string
  noResultsDescription: string
  clearFilters: string
  listRefreshing: string
  /** Screen-reader announcement for `DataTable` when a fetch settles (`0` for no results). */
  listResultsAnnouncement: (count: number) => string
  /** Screen-reader announcement for `DataTable` when a fetch fails. */
  listLoadFailedAnnouncement: string
  /** `DataTableViewOptions`' button and menu label. */
  columns: string
  toggleColumns: string
  sortAscending: string
  sortDescending: string
  hideColumn: string
  /** The sort button's accessible name for a column title and its current sort. */
  sortButtonLabel: (title: string, sorted: false | 'asc' | 'desc') => string
  /** The "any value" item of a select filter: `وضعیت: همه` / `Status: All`. */
  filterAll: (label: string) => string
  /** Mobile filter drawer button and title. */
  filters: string
  /** Accessible name for the mobile filter button when active filters are hidden inside it. */
  filtersWithCount: (count: number) => string
  /** Group label for active filter chips. */
  activeFilters: string
  /** Label + formatted value for an active filter trigger or chip: `وضعیت: پرداخت‌شده` / `Status: Paid`. */
  filterValue: (label: string, value: string) => string
  /** Accessible name of an active filter chip button: `حذف فیلتر وضعیت: پرداخت‌شده`. */
  removeFilter: (label: string, value: string) => string
  /** Short clear action inside a single filter (search box, multi-select, date range). */
  clear: string
  /** Mobile filter drawer close button, with total row count when known. */
  showResults: (count?: number) => string
  /** Separator between the start and end dates on a date-range trigger (`' تا '` / `' – '`). */
  dateRangeSeparator: string
  /** Formatted date-range value for an active filter chip. */
  dateRangeLabel: (from: string, to?: string) => string
  /** Visible label next to the card list's select-all checkbox. */
  selectAll: string
  /** Label for the mobile card list's sort select. */
  sortBy: string
  /** One option in the mobile card list's sort select: `مبلغ، نزولی` / `Total, descending`. */
  sortOption: (title: string, direction: 'asc' | 'desc') => string
  selectAllRows: string
  selectRow: string
  /** Hidden header label of `actionsColumn()`. */
  actions: string
  bulkActions: string
  rowsSelected: (count: number) => string
  clearSelection: string
  rowsPerPage: string
  pageOf: (page: number, pageCount: number) => string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
  previous: string
  next: string
  /** The button under a list that grows (`DataTablePagination`'s `loadMore`). */
  loadMore: string

  // Forms
  leaveTitle: string
  leaveDescription: string
  leaveConfirm: string
  leaveCancel: string
  /** Form-level message when a failed submit has an error on a field not on screen with no known label. */
  hiddenFieldError: string

  // Theme
  switchToDark: string
  switchToLight: string

  // Keyboard shortcuts
  /** Title of the shortcuts dialog (`?`) and the name of its shortcut. */
  keyboardShortcuts: string
  /** The shortcuts dialog's switch for single-key shortcuts (WCAG 2.1.4). */
  singleKeyShortcuts: string
  singleKeyShortcutsDescription: string
  /** The shortcuts dialog on a page with none. */
  noShortcuts: string
  /** Shortcut groups (`meta.group`) of Ravand's own shortcuts. */
  shortcutsGeneral: string
  shortcutsNavigation: string
  shortcutsList: string
  shortcutsForm: string
  /** `CommandPalette`: its trigger, dialog title, input and groups. */
  commandPalette: string
  commandPlaceholder: string
  commandPages: string
  commandActions: string
  toggleSidebar: string
  /** A route shortcut from `staticData.hotkey`: `رفتن به سفارش‌ها` / `Go to Orders`. */
  goTo: (title: string) => string
  /** `Form`'s shortcuts. */
  submitForm: string
  /** `DataTableToolbar`'s shortcut to its search box. */
  focusSearch: string
  /** `DataTable`'s row shortcuts. */
  nextRow: string
  previousRow: string
  toggleRow: string
  openRow: string
}

const format = ({ formatNumber, formatMoney, formatDate }: Formatters) => ({
  formatNumber,
  formatMoney: (value: number, unit?: string) => formatMoney(value, { unit }),
  formatDate,
})

const persian = (formatters: Formatters): RavandStrings => ({
  ...format(formatters),

  cancel: 'انصراف',
  confirm: 'تأیید',
  save: 'ذخیره',
  retry: 'تلاش دوباره',
  yes: 'بله',
  no: 'خیر',
  selectPlaceholder: 'انتخاب کنید',
  noMatches: 'موردی پیدا نشد',
  unknownError: 'خطایی رخ داد. دوباره تلاش کنید.',

  accessDeniedTitle: 'دسترسی ندارید',
  accessDeniedDescription:
    'برای دیدن این صفحه دسترسی لازم را ندارید. اگر فکر می‌کنید اشتباه است، با مدیر پنل تماس بگیرید.',
  errorTitle: 'مشکلی پیش آمد',
  notFoundTitle: 'صفحه پیدا نشد',
  notFoundDescription: 'آدرس را بررسی کنید یا از منو صفحهٔ دیگری را باز کنید.',
  pageLoading: 'در حال بارگذاری صفحه',

  mainMenu: 'منوی اصلی',
  bottomNavigation: 'ناوبری موبایل',
  moreMenu: 'بیشتر',
  pageSections: 'بخش‌های صفحه',
  recordNavigation: 'جابه‌جایی در فهرست',
  recordOf: (index, total) =>
    `${formatters.formatDigits(index)} از ${formatters.formatDigits(total)}`,
  nextRecord: (record) => (record ? `${record} بعدی` : 'مورد بعدی'),
  previousRecord: (record) => (record ? `${record} قبلی` : 'مورد قبلی'),

  emptyList: 'موردی وجود ندارد',
  listLoadFailed: 'بارگذاری فهرست ناموفق بود',
  noResultsTitle: 'نتیجه‌ای پیدا نشد',
  noResultsDescription: 'با فیلترهای فعلی ردیفی وجود ندارد.',
  clearFilters: 'پاک کردن فیلترها',
  listRefreshing: 'در حال به‌روزرسانی فهرست',
  listResultsAnnouncement: (count) =>
    count === 0
      ? 'نتیجه‌ای یافت نشد.'
      : `${formatters.formatDigits(count)} نتیجه یافت شد.`,
  listLoadFailedAnnouncement: 'بارگذاری فهرست ناموفق بود.',
  columns: 'ستون‌ها',
  toggleColumns: 'نمایش ستون‌ها',
  sortAscending: 'صعودی',
  sortDescending: 'نزولی',
  hideColumn: 'پنهان کردن ستون',
  sortButtonLabel: (title, sorted) =>
    `${title}، ${sorted === 'asc' ? 'مرتب صعودی' : sorted === 'desc' ? 'مرتب نزولی' : 'مرتب‌سازی'}`,
  filterAll: (label) => `${label}: همه`,
  filters: 'فیلترها',
  filtersWithCount: (count) =>
    count ? `فیلترها، ${formatters.formatDigits(count)} فعال` : 'فیلترها',
  activeFilters: 'فیلترهای فعال',
  filterValue: (label, value) => `${label}: ${value}`,
  removeFilter: (label, value) => `حذف فیلتر ${label}: ${value}`,
  clear: 'پاک کردن',
  showResults: (count) =>
    count === undefined
      ? 'نمایش نتایج'
      : `نمایش ${formatters.formatDigits(count)} نتیجه`,
  dateRangeSeparator: ' تا ',
  dateRangeLabel: (from, to) => (to ? `${from} تا ${to}` : `از ${from}`),
  selectAll: 'انتخاب همه',
  sortBy: 'مرتب‌سازی',
  sortOption: (title, direction) =>
    `${title}، ${direction === 'asc' ? 'صعودی' : 'نزولی'}`,
  selectAllRows: 'انتخاب همهٔ ردیف‌های این صفحه',
  selectRow: 'انتخاب ردیف',
  actions: 'عملیات',
  bulkActions: 'عملیات گروهی',
  rowsSelected: (count) => `${formatters.formatDigits(count)} ردیف انتخاب شده`,
  clearSelection: 'لغو انتخاب',
  rowsPerPage: 'ردیف در صفحه',
  pageOf: (page, pageCount) =>
    `صفحهٔ ${formatters.formatDigits(page)} از ${formatters.formatDigits(pageCount)}`,
  firstPage: 'صفحهٔ اول',
  previousPage: 'صفحهٔ قبل',
  nextPage: 'صفحهٔ بعد',
  lastPage: 'صفحهٔ آخر',
  previous: 'قبلی',
  next: 'بعدی',
  loadMore: 'نمایش موارد بیشتر',

  leaveTitle: 'تغییرات ذخیره نشده‌اند',
  leaveDescription: 'اگر از این صفحه خارج شوید، تغییرات از بین می‌روند.',
  leaveConfirm: 'خروج',
  leaveCancel: 'ماندن',
  hiddenFieldError:
    'برخی از مقادیر فرم معتبر نیستند. فرم را بررسی کنید و دوباره تلاش کنید.',

  switchToDark: 'رفتن به حالت تیره',
  switchToLight: 'رفتن به حالت روشن',

  keyboardShortcuts: 'میانبرهای صفحه‌کلید',
  singleKeyShortcuts: 'میانبرهای تک‌کلیدی',
  singleKeyShortcutsDescription:
    'میانبرهایی مثل J و / که بدون Ctrl یا ⌘ کار می‌کنند.',
  noShortcuts: 'این صفحه میانبری ندارد.',
  shortcutsGeneral: 'عمومی',
  shortcutsNavigation: 'رفتن به صفحه',
  shortcutsList: 'فهرست',
  shortcutsForm: 'فرم',
  commandPalette: 'جستجو یا فرمان',
  commandPlaceholder: 'نام صفحه یا فرمان را بنویسید…',
  commandPages: 'صفحه‌ها',
  commandActions: 'فرمان‌ها',
  toggleSidebar: 'باز و بسته کردن منو',
  goTo: (title) => `رفتن به ${title}`,
  submitForm: 'ثبت فرم',
  focusSearch: 'جستجو در فهرست',
  nextRow: 'ردیف بعد',
  previousRow: 'ردیف قبل',
  toggleRow: 'انتخاب ردیف',
  openRow: 'باز کردن ردیف',
})

const english = (formatters: Formatters): RavandStrings => ({
  ...format(formatters),

  cancel: 'Cancel',
  confirm: 'Confirm',
  save: 'Save',
  retry: 'Try again',
  yes: 'Yes',
  no: 'No',
  selectPlaceholder: 'Select…',
  noMatches: 'No results found',
  unknownError: 'Something went wrong. Please try again.',

  accessDeniedTitle: 'Access denied',
  accessDeniedDescription:
    "You don't have permission to view this page. If you think this is a mistake, contact the panel administrator.",
  errorTitle: 'Something went wrong',
  notFoundTitle: 'Page not found',
  notFoundDescription: 'Check the address, or open another page from the menu.',
  pageLoading: 'Loading page',

  mainMenu: 'Main menu',
  bottomNavigation: 'Mobile navigation',
  moreMenu: 'More',
  pageSections: 'Page sections',
  recordNavigation: 'Record navigation',
  recordOf: (index, total) =>
    `${formatters.formatNumber(index)} of ${formatters.formatNumber(total)}`,
  nextRecord: (record) => (record ? `Next ${record}` : 'Next record'),
  previousRecord: (record) =>
    record ? `Previous ${record}` : 'Previous record',

  emptyList: 'Nothing here yet',
  listLoadFailed: "Couldn't load the list",
  noResultsTitle: 'No results',
  noResultsDescription: 'No rows match the current filters.',
  clearFilters: 'Clear filters',
  listRefreshing: 'Updating the list',
  listResultsAnnouncement: (count) =>
    count === 0
      ? 'No results found.'
      : `${formatters.formatNumber(count)} ${count === 1 ? 'result' : 'results'} found.`,
  listLoadFailedAnnouncement: "Couldn't load the list.",
  columns: 'Columns',
  toggleColumns: 'Toggle columns',
  sortAscending: 'Ascending',
  sortDescending: 'Descending',
  hideColumn: 'Hide column',
  sortButtonLabel: (title, sorted) =>
    `${title}, ${sorted === 'asc' ? 'sorted ascending' : sorted === 'desc' ? 'sorted descending' : 'sort'}`,
  filterAll: (label) => `${label}: All`,
  filters: 'Filters',
  filtersWithCount: (count) =>
    count ? `Filters, ${formatters.formatNumber(count)} active` : 'Filters',
  activeFilters: 'Active filters',
  filterValue: (label, value) => `${label}: ${value}`,
  removeFilter: (label, value) => `Remove filter ${label}: ${value}`,
  clear: 'Clear',
  showResults: (count) =>
    count === undefined
      ? 'Show results'
      : `Show ${formatters.formatNumber(count)} ${count === 1 ? 'result' : 'results'}`,
  dateRangeSeparator: ' – ',
  dateRangeLabel: (from, to) => (to ? `${from} – ${to}` : `From ${from}`),
  selectAll: 'Select all',
  sortBy: 'Sort by',
  sortOption: (title, direction) =>
    `${title}, ${direction === 'asc' ? 'ascending' : 'descending'}`,
  selectAllRows: 'Select all rows on this page',
  selectRow: 'Select row',
  actions: 'Actions',
  bulkActions: 'Bulk actions',
  rowsSelected: (count) =>
    `${formatters.formatNumber(count)} ${count === 1 ? 'row' : 'rows'} selected`,
  clearSelection: 'Clear selection',
  rowsPerPage: 'Rows per page',
  pageOf: (page, pageCount) =>
    `Page ${formatters.formatNumber(page)} of ${formatters.formatNumber(pageCount)}`,
  firstPage: 'Go to first page',
  previousPage: 'Go to previous page',
  nextPage: 'Go to next page',
  lastPage: 'Go to last page',
  previous: 'Previous',
  next: 'Next',
  loadMore: 'Load more',

  leaveTitle: 'You have unsaved changes',
  leaveDescription: 'If you leave this page, your changes will be lost.',
  leaveConfirm: 'Leave',
  leaveCancel: 'Stay',
  hiddenFieldError:
    'Some form values are invalid. Check the form and try again.',

  switchToDark: 'Switch to dark mode',
  switchToLight: 'Switch to light mode',

  keyboardShortcuts: 'Keyboard shortcuts',
  singleKeyShortcuts: 'Single-key shortcuts',
  singleKeyShortcutsDescription:
    'Shortcuts such as J and / that work without Ctrl or ⌘.',
  noShortcuts: 'This page has no shortcuts.',
  shortcutsGeneral: 'General',
  shortcutsNavigation: 'Go to',
  shortcutsList: 'List',
  shortcutsForm: 'Form',
  commandPalette: 'Search or run a command',
  commandPlaceholder: 'Type a page or command…',
  commandPages: 'Pages',
  commandActions: 'Commands',
  toggleSidebar: 'Toggle the menu',
  goTo: (title) => `Go to ${title}`,
  submitForm: 'Submit the form',
  focusSearch: 'Search the list',
  nextRow: 'Next row',
  previousRow: 'Previous row',
  toggleRow: 'Select the row',
  openRow: 'Open the row',
})

/**
 * Ravand's strings for a locale: Persian texts for Persian, English ones for every other language,
 * with the locale's numbers, dates and currency. Spread it to write your own language.
 *
 * @example
 * const de = {
 *   ...createRavandStrings('de-DE', { currency: 'EUR' }),
 *   save: 'Speichern',
 * }
 * de.formatMoney(1250) // '1.250,00 €'
 */
export function createRavandStrings(
  locale: string,
  options?: { currency?: string },
): RavandStrings {
  const formatters = createFormatters(locale, options)
  return resolveLocale(locale).language === 'fa'
    ? persian(formatters)
    : english(formatters)
}

/**
 * Ravand's Persian strings: what `locale="fa-IR"` uses.
 *
 * @example
 * faRavandStrings.clearFilters // 'پاک کردن فیلترها'
 * faRavandStrings.pageOf(2, 7) // 'صفحهٔ ۲ از ۷'
 */
export const faRavandStrings: RavandStrings = createRavandStrings('fa-IR')

/**
 * Ravand's English strings: the default, and the fallback for a language without its own.
 *
 * @example
 * enRavandStrings.clearFilters // 'Clear filters'
 * enRavandStrings.pageOf(2, 7) // 'Page 2 of 7'
 */
export const enRavandStrings: RavandStrings = createRavandStrings('en-US')

/**
 * The strings `RavandProvider` sets (`null` outside one: `useRavandStrings` then follows ui's
 * `LocaleProvider`, English by default).
 *
 * @example
 * <RavandStringsContext value={{ ...enRavandStrings, save: 'Submit' }}>
 *   <OrderForm />
 * </RavandStringsContext>
 */
export const RavandStringsContext = createContext<RavandStrings | null>(null)
