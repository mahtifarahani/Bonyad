// What admin panels ask for in words the component synonyms (`tooling/knowledge/ui.mjs`) don't
// cover. `missing` marks a need @bonyad/ui has no component for; `targets` are then its nearest
// building blocks, and may be empty. Without `missing`, `targets` are the answer, best first.
export interface Concept {
  /** `|`-separated, English and Persian. The longest alias found in a need wins. */
  aliases: string
  targets: string[]
  missing?: string
  note?: string
}

export const CONCEPTS: Concept[] = [
  // No component
  {
    missing: 'kanban board',
    aliases: 'kanban|kanban board|board|task board|کانبان|برد',
    targets: ['card', 'badge', 'scroll-area'],
    note: 'Dragging cards needs a drag-and-drop library.',
  },
  {
    missing: 'sortable list',
    aliases:
      'drag and drop list|drag and drop row|sortable|sortable list|reorder|drag to reorder|جابجایی ردیف',
    targets: ['item', 'table'],
    note: 'Reordering needs a drag-and-drop library.',
  },
  {
    missing: 'audit log',
    aliases: 'audit log|audit trail',
    targets: ['table', 'item', 'timeline'],
  },
  {
    missing: 'rich text editor',
    aliases:
      'rich text|rich text editor|text editor|html editor|markdown editor|wysiwyg|ویرایشگر|ویرایشگر متن',
    targets: ['textarea', 'toggle-group'],
    note: '`textarea` is plain text; formatting needs an editor library.',
  },
  {
    missing: 'code editor or viewer',
    aliases:
      'code editor|code block|json editor|json viewer|diff viewer|ویرایشگر کد',
    targets: ['textarea', 'scroll-area'],
  },
  {
    missing: 'date and time picker',
    aliases:
      'date and time|date and time picker|date time|date time picker|datetime|datetime picker|تاریخ و ساعت|تاریخ و زمان|انتخاب تاریخ و ساعت',
    targets: ['date-picker', 'time-input'],
    note: 'Put a `date-picker` next to a `time-input`.',
  },
  {
    aliases:
      'time picker|timepicker|time input|time field|time select|انتخاب ساعت|انتخاب زمان',
    targets: ['time-input', 'select'],
    note: 'For fixed slots (09:00, 09:30, …) use a `select`.',
  },
  {
    missing: 'scheduler',
    aliases:
      'scheduler|week view|day view|agenda|weekly calendar|تقویم هفتگی|برنامه هفتگی',
    targets: ['jalali-calendar', 'table'],
  },
  {
    missing: 'Gantt chart',
    aliases: 'gantt|gantt chart|گانت|نمودار گانت',
    targets: ['table', 'scroll-area'],
  },
  {
    missing: 'stat card',
    aliases:
      'stat card|stats card|stat tile|statistic card|metric card|kpi|kpi card|کارت آمار|کارت آماری|شاخص',
    targets: ['card', 'badge', 'chart'],
  },
  {
    missing: 'heatmap',
    aliases: 'heatmap|heat map|contribution graph|نقشه حرارتی',
    targets: ['chart', 'table'],
    note: 'Draw it in `chart` with the `cell` mark of @tanstack/charts.',
  },
  {
    missing: 'map',
    aliases: 'map|map view|google map|location picker|نقشه|انتخاب موقعیت',
    targets: ['aspect-ratio'],
    note: 'A map needs a map library; `aspect-ratio` only holds its place.',
  },
  {
    missing: 'copy button',
    aliases: 'copy|copy button|copy to clipboard|clipboard|کپی|دکمه کپی',
    targets: ['button', 'input-group', 'sonner'],
  },
  {
    missing: 'IBAN input',
    aliases: 'iban|iban input|sheba|شبا|شماره شبا',
    targets: ['input', 'input-group'],
    note: 'It is text, so not a `number-input`.',
  },
  {
    missing: 'bank card number input',
    aliases: 'card number|card number input|credit card|شماره کارت',
    targets: ['input', 'input-group'],
    note: 'It is text, so not a `number-input`.',
  },
  {
    missing: 'phone number input',
    aliases:
      'phone number|phone number input|mobile number|mobile number input|شماره موبایل|شماره تلفن|تلفن',
    targets: ['input', 'input-group'],
    note: 'It is text, so not a `number-input`.',
  },
  {
    missing: 'national id input',
    aliases: 'national id|national id input|national code|کد ملی|شناسه ملی',
    targets: ['input'],
    note: 'It is text, so not a `number-input`.',
  },
  {
    missing: 'percentage input',
    aliases: 'percentage input|percent input|percentage field|ورودی درصد',
    targets: ['number-input', 'input-group'],
  },
  {
    missing: 'notification bell',
    aliases:
      'notification bell|notification center|notification list|notification menu|bell|زنگوله|زنگوله اعلان|مرکز اعلان',
    targets: ['button', 'badge', 'popover'],
    note: '`sonner` only shows short-lived toasts.',
  },
  {
    missing: 'chat',
    aliases: 'chat|chat message|chat bubble|conversation|messenger|چت|گفتگو',
    targets: ['item', 'avatar', 'textarea'],
  },
  {
    missing: 'comments thread',
    aliases: 'comment|comment thread|نظرات|دیدگاه',
    targets: ['item', 'avatar', 'textarea'],
  },
  {
    missing: 'file manager',
    aliases: 'file manager|file browser|file explorer|مدیریت فایل',
    targets: ['table', 'item', 'file-dropzone'],
  },
  {
    missing: 'transfer list',
    aliases: 'transfer list|dual list|dual listbox',
    targets: ['item', 'checkbox', 'button'],
  },
  {
    missing: 'infinite list',
    aliases: 'infinite scroll|infinite list|virtual list|اسکرول بی نهایت',
    targets: ['scroll-area', 'item', 'spinner'],
  },
  {
    missing: 'permissions matrix',
    aliases: 'permission matrix|permission table|role matrix|ماتریس دسترسی',
    targets: ['table', 'checkbox'],
  },
  {
    missing: 'filter bar',
    aliases:
      'filter bar|filter toolbar|filter panel|table filter|نوار فیلتر|فیلتر جدول',
    targets: ['input-group', 'select', 'date-range-picker'],
  },
  {
    missing: 'speed dial',
    aliases: 'speed dial|fab menu',
    targets: ['dropdown-menu', 'button'],
  },
  {
    missing: 'language switcher',
    aliases:
      'language switch|language switcher|language select|language menu|locale switcher|تغییر زبان|انتخاب زبان',
    targets: ['dropdown-menu', 'select', 'locale', 'direction'],
  },
  {
    missing: 'page header',
    aliases: 'page header|page title|هدر صفحه|سربرگ صفحه',
    targets: ['breadcrumb', 'button'],
    note: '@bonyad/ravand has it: `PageLayout`.',
  },
  {
    missing: 'app bar',
    aliases: 'app bar|top bar|navbar|header bar|نوار بالا',
    targets: ['navigation-menu', 'breadcrumb', 'button'],
    note: '@bonyad/ravand has a panel layout: `MainLayout`.',
  },
  {
    missing: 'login form',
    aliases: 'login|login form|login page|sign in form|فرم ورود|صفحه ورود',
    targets: ['field', 'input', 'password-input', 'card'],
  },
  {
    missing: 'line items editor',
    aliases: 'line item|repeatable row|dynamic row|اقلام|اقلام سفارش',
    targets: ['table', 'number-input', 'button'],
  },
  {
    missing: 'video player',
    aliases: 'video|video player|audio player|ویدیو|پخش ویدیو',
    targets: ['aspect-ratio'],
  },
  {
    missing: 'QR code or barcode',
    aliases: 'qr|qr code|barcode|بارکد|کد qr',
    targets: [],
  },
  {
    missing: 'signature pad',
    aliases: 'signature|signature pad|امضا',
    targets: [],
  },

  // Other words for a component
  {
    aliases: 'color picker|colour picker|color input|انتخاب رنگ',
    targets: ['color-picker'],
  },
  {
    aliases:
      'crop image|image crop|crop photo|crop avatar|avatar crop|برش عکس|برش تصویر|کراپ عکس',
    targets: ['image-cropper', 'file-dropzone'],
  },
  {
    aliases:
      'tree|treeview|tree view|hierarchy|nested list|org chart|organization chart|درخت|درختی|سلسله مراتب|چارت سازمانی|نمودار سازمانی',
    targets: ['tree'],
  },
  {
    aliases:
      'avatar upload|upload avatar|profile photo upload|profile picture upload|آپلود عکس پروفایل|آپلود آواتار',
    targets: ['file-dropzone', 'avatar'],
  },
  {
    aliases: 'search box|search bar|search input|search field|جستجو|نوار جستجو',
    targets: ['input-group', 'combobox', 'command'],
  },
  {
    aliases: 'multi select|multiselect|multi select with chip|چند انتخابی',
    targets: ['combobox'],
  },
  {
    aliases:
      'tag input|tag field|token input|chip input|email recipient|ورودی برچسب|ورودی تگ|برچسب ها',
    targets: ['token-input', 'combobox'],
  },
  {
    aliases:
      'mention|mention input|user mention|slash command|slash menu|منشن|پاسخ آماده',
    targets: ['trigger-menu'],
  },
  {
    aliases:
      'autocomplete|autosuggest|datalist|free text with suggestion|پیشنهاد متن|تکمیل خودکار',
    targets: ['autocomplete', 'combobox'],
  },
  {
    aliases:
      'user menu|account menu|profile menu|avatar menu|منوی کاربر|منوی حساب',
    targets: ['dropdown-menu', 'avatar'],
  },
  {
    aliases:
      'success color|success colour|warning color|warning colour|info color|status color|status colour|green button|approve button|رنگ موفقیت|رنگ هشدار|رنگ وضعیت|دکمه سبز|دکمه تایید',
    targets: ['theme', 'button', 'badge'],
  },
  {
    aliases:
      'toggle dark mode|dark mode toggle|dark mode switch|theme toggle|theme switch|theme switcher',
    targets: ['theme', 'switch'],
  },
  {
    aliases:
      'month view|month calendar|event calendar|calendar with event|تقویم ماهانه|تقویم رویداد',
    targets: ['jalali-calendar', 'calendar'],
  },
  {
    aliases: 'side panel|پنل کناری|کشو',
    targets: ['sheet', 'drawer'],
  },
  {
    aliases:
      'address form|edit form|create form|contact form|settings form|settings page|صفحه تنظیمات|فرم آدرس',
    targets: ['field', 'input', 'card'],
  },
  {
    aliases: 'country select|city select|انتخاب کشور|انتخاب شهر|انتخاب استان',
    targets: ['combobox', 'select'],
  },
  { aliases: 'pricing table|pricing card', targets: ['card'] },
  {
    aliases: 'number stepper|quantity stepper|plus minus counter',
    targets: ['number-stepper', 'number-input'],
  },
  { aliases: 'image gallery|گالری|گالری تصاویر', targets: ['carousel'] },
  { aliases: 'حذف|تایید حذف', targets: ['alert-dialog'] },
  { aliases: 'لیست|فهرست', targets: ['table', 'item'] },
  { aliases: 'خطا|پیام خطا', targets: ['alert', 'field'] },
  { aliases: 'کارت', targets: ['card'] },
  { aliases: 'آواتار|عکس پروفایل', targets: ['avatar'] },
  { aliases: 'نوار پیشرفت|پیشرفت', targets: ['progress'] },
  {
    aliases:
      'timeline|activity feed|activity log|order history|تایم لاین|خط زمانی|تاریخچه|تاریخچه فعالیت|تاریخچه سفارش',
    targets: ['timeline'],
  },
  {
    aliases:
      'stepper|wizard|multi step|multistep|form step|step indicator|checkout step|مراحل|چند مرحله|چندمرحله|ویزارد|گام',
    targets: ['stepper'],
  },
  {
    aliases: 'rating|star rating|review star|امتیاز|امتیازدهی|ستاره',
    targets: ['rating'],
  },
  {
    aliases: 'meter|gauge|quota bar|storage usage|سهمیه|ظرفیت|گیج',
    targets: ['meter'],
  },
  {
    aliases: 'segmented control|segmented|pill switch|کنترل چندبخشی|سگمنت',
    targets: ['segmented-control'],
  },
  { aliases: 'مسیر راهنما', targets: ['breadcrumb'] },
  { aliases: 'تولتیپ|راهنما', targets: ['tooltip'] },
  { aliases: 'چک باکس', targets: ['checkbox'] },
  { aliases: 'آکاردئون|سوالات متداول', targets: ['accordion'] },
  { aliases: 'توضیحات|متن چند خطی', targets: ['textarea'] },
  { aliases: 'در حال بارگذاری|لودینگ', targets: ['spinner', 'skeleton'] },
]
