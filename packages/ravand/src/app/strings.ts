import { createContext } from 'react'

import {
  formatDate as formatPersianDate,
  formatMoney as formatPersianMoney,
  formatNumber as formatPersianNumber,
  isISODate,
  parseISODate,
  toPersianDigits,
} from '@bonyad/ui/lib/persian'

/** A date Ravand can format: an ISO date (`yyyy-MM-dd`, read as local), a `Date` or a timestamp. */
export type RavandDateValue = Date | string | number

/**
 * Every text Ravand renders itself (labels, screen-reader names, empty states, page titles) and
 * how it writes numbers, money and dates. `RavandProvider` picks Persian (`dir="rtl"`, the
 * default: Persian digits, Jalali dates) or English (`dir="ltr"`: Latin digits, Gregorian dates);
 * its `strings` prop overrides single keys.
 *
 * @example
 * <RavandProvider dir="ltr" strings={{ emptyList: 'No orders yet' }}>
 *   <Outlet />
 * </RavandProvider>
 */
export interface RavandStrings {
  // Numbers and dates
  /** A number with the locale's digits and separators: `۱٬۲۵۰` / `1,250`. */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  /** An amount with its unit: `۱٬۲۵۰٬۰۰۰ تومان` / `1,250,000 Toman`. */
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
  /** Overflow button in `MainLayout`'s mobile bottom navigation that opens the sidebar sheet. */
  moreMenu: string
  /** `TabLayout`'s tab list. */
  pageSections: string

  // Tables
  /** `DataTable` with no rows and no filters. */
  emptyList: string
  listLoadFailed: string
  noResultsTitle: string
  noResultsDescription: string
  clearFilters: string
  listRefreshing: string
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

  // Forms
  leaveTitle: string
  leaveDescription: string
  leaveConfirm: string
  leaveCancel: string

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

const toDate = (value: RavandDateValue): Date =>
  value instanceof Date
    ? value
    : typeof value === 'string' && isISODate(value)
      ? parseISODate(value)
      : new Date(value)

/**
 * Ravand's Persian strings: the default, and what `dir="rtl"` uses.
 *
 * @example
 * faRavandStrings.clearFilters // 'پاک کردن فیلترها'
 * faRavandStrings.pageOf(2, 7) // 'صفحهٔ ۲ از ۷'
 */
export const faRavandStrings: RavandStrings = {
  formatNumber: formatPersianNumber,
  formatMoney: (value, unit) => formatPersianMoney(value, { unit }),
  formatDate: formatPersianDate,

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

  emptyList: 'موردی وجود ندارد',
  listLoadFailed: 'بارگذاری فهرست ناموفق بود',
  noResultsTitle: 'نتیجه‌ای پیدا نشد',
  noResultsDescription: 'با فیلترهای فعلی ردیفی وجود ندارد.',
  clearFilters: 'پاک کردن فیلترها',
  listRefreshing: 'در حال به‌روزرسانی فهرست',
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
    count ? `فیلترها، ${toPersianDigits(count)} فعال` : 'فیلترها',
  activeFilters: 'فیلترهای فعال',
  filterValue: (label, value) => `${label}: ${value}`,
  removeFilter: (label, value) => `حذف فیلتر ${label}: ${value}`,
  clear: 'پاک کردن',
  showResults: (count) =>
    count === undefined
      ? 'نمایش نتایج'
      : `نمایش ${toPersianDigits(count)} نتیجه`,
  dateRangeSeparator: ' تا ',
  dateRangeLabel: (from, to) => (to ? `${from} تا ${to}` : `از ${from}`),
  selectAll: 'انتخاب همه',
  sortBy: 'مرتب‌سازی',
  sortOption: (title, direction) =>
    `${title}، ${direction === 'asc' ? 'صعودی' : 'نزولی'}`,
  selectAllRows: 'انتخاب همهٔ ردیف‌های این صفحه',
  selectRow: 'انتخاب ردیف',
  bulkActions: 'عملیات گروهی',
  rowsSelected: (count) => `${toPersianDigits(count)} ردیف انتخاب شده`,
  clearSelection: 'لغو انتخاب',
  rowsPerPage: 'ردیف در صفحه',
  pageOf: (page, pageCount) =>
    `صفحهٔ ${toPersianDigits(page)} از ${toPersianDigits(pageCount)}`,
  firstPage: 'صفحهٔ اول',
  previousPage: 'صفحهٔ قبل',
  nextPage: 'صفحهٔ بعد',
  lastPage: 'صفحهٔ آخر',
  previous: 'قبلی',
  next: 'بعدی',

  leaveTitle: 'تغییرات ذخیره نشده‌اند',
  leaveDescription: 'اگر از این صفحه خارج شوید، تغییرات از بین می‌روند.',
  leaveConfirm: 'خروج',
  leaveCancel: 'ماندن',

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
}

const formatEnglishNumber = (
  value: number,
  options?: Intl.NumberFormatOptions,
) => new Intl.NumberFormat('en-US', options).format(value)

/**
 * Ravand's English strings: what `dir="ltr"` uses (Latin digits, Gregorian dates).
 *
 * @example
 * enRavandStrings.clearFilters // 'Clear filters'
 * enRavandStrings.pageOf(2, 7) // 'Page 2 of 7'
 */
export const enRavandStrings: RavandStrings = {
  formatNumber: formatEnglishNumber,
  formatMoney: (value, unit = 'Toman') =>
    `${formatEnglishNumber(value)} ${unit}`,
  formatDate: (
    value,
    options = { day: 'numeric', month: 'short', year: 'numeric' },
  ) => new Intl.DateTimeFormat('en-US', options).format(toDate(value)),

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

  emptyList: 'Nothing here yet',
  listLoadFailed: "Couldn't load the list",
  noResultsTitle: 'No results',
  noResultsDescription: 'No rows match the current filters.',
  clearFilters: 'Clear filters',
  listRefreshing: 'Updating the list',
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
    count ? `Filters, ${formatEnglishNumber(count)} active` : 'Filters',
  activeFilters: 'Active filters',
  filterValue: (label, value) => `${label}: ${value}`,
  removeFilter: (label, value) => `Remove filter ${label}: ${value}`,
  clear: 'Clear',
  showResults: (count) =>
    count === undefined
      ? 'Show results'
      : `Show ${formatEnglishNumber(count)} ${count === 1 ? 'result' : 'results'}`,
  dateRangeSeparator: ' – ',
  dateRangeLabel: (from, to) => (to ? `${from} – ${to}` : `From ${from}`),
  selectAll: 'Select all',
  sortBy: 'Sort by',
  sortOption: (title, direction) =>
    `${title}, ${direction === 'asc' ? 'ascending' : 'descending'}`,
  selectAllRows: 'Select all rows on this page',
  selectRow: 'Select row',
  bulkActions: 'Bulk actions',
  rowsSelected: (count) =>
    `${formatEnglishNumber(count)} ${count === 1 ? 'row' : 'rows'} selected`,
  clearSelection: 'Clear selection',
  rowsPerPage: 'Rows per page',
  pageOf: (page, pageCount) =>
    `Page ${formatEnglishNumber(page)} of ${formatEnglishNumber(pageCount)}`,
  firstPage: 'Go to first page',
  previousPage: 'Go to previous page',
  nextPage: 'Go to next page',
  lastPage: 'Go to last page',
  previous: 'Previous',
  next: 'Next',

  leaveTitle: 'You have unsaved changes',
  leaveDescription: 'If you leave this page, your changes will be lost.',
  leaveConfirm: 'Leave',
  leaveCancel: 'Stay',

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
}

/**
 * The strings `RavandProvider` sets (`null` outside one: `useRavandStrings` then follows ui's
 * direction strings, Persian by default).
 *
 * @example
 * <RavandStringsContext value={{ ...enRavandStrings, save: 'Submit' }}>
 *   <OrderForm />
 * </RavandStringsContext>
 */
export const RavandStringsContext = createContext<RavandStrings | null>(null)
