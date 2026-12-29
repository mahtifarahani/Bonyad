'use client'

/**
 * The few strings inside the components (screen-reader labels, the command palette and
 * mobile-sidebar titles, the additions' default texts). Persian and English come with the package;
 * any other language passes its own to `LocaleProvider`.
 *
 * `LocaleProvider` from `@bonyad/ui/locale` picks them by language, never by reading direction.
 * Without one the components speak English. The keys are the English text: shadcn's own
 * (`i18n/components.fa.json`), then the texts Bonyad's patches and additions bring.
 */
import * as React from 'react'

/** The English text the components render, by key. */
export type UiStrings = {
  breadcrumb: string
  Close: string
  'Command Palette': string
  'Displays the mobile sidebar.': string
  'Go to next page': string
  'Go to previous page': string
  Loading: string
  More: string
  'More pages': string
  Next: string
  'Next slide': string
  pagination: string
  Previous: string
  'Previous slide': string
  'Search for a command to run...': string
  Sidebar: string
  'Toggle Sidebar': string
  // Bonyad's patches and additions
  'Already in the list': string
  Alpha: string
  'Bottom edge': string
  'Bottom left corner': string
  'Bottom navigation': string
  'Bottom right corner': string
  Brightness: string
  'Caps Lock is on': string
  'Choose file': string
  'Choose the month': string
  'Choose the year': string
  /** What a screen reader calls a `Carousel`, after its name. */
  carousel: string
  Clear: string
  Collapsed: string
  "Couldn't load. Try again.": string
  Decrease: string
  'Drop a file here': string
  Expanded: string
  'Color code': string
  'Crop area': string
  Empty: string
  'Enter a whole date': string
  'Enter a whole time': string
  /** The last button of a `Tour`. */
  Finish: string
  Flip: string
  'Go to next month': string
  'Go to previous month': string
  Hue: string
  Increase: string
  Invalid: string
  'No results': string
  'No room for more': string
  /** The name of the region with the toasts. */
  Notifications: string
  of: string
  'Left edge': string
  Options: string
  'Or choose one with the button below': string
  'Pick a color from the screen': string
  'Pick a date': string
  'Pick a date range': string
  'Press Enter to add it': string
  Presets: string
  Remove: string
  Removed: string
  Resize: string
  Results: string
  'Right edge': string
  Rotate: string
  Saturation: string
  'Search options': string
  Selected: string
  /** Ends a `Tour` before its last step. */
  Skip: string
  /** What a screen reader calls a `CarouselItem`. */
  slide: string
  'Show options': string
  'Show password': string
  /** A bar of `Waterfall`. The times replace `{start}` and `{duration}`. */
  'Starts at {start}, lasts {duration}': string
  Today: string
  /** The step a `Tour` is at. */
  '{value} of {max}': string
  '{value} of {max} stars': string
  'This date is not available': string
  'This time is not available': string
  'Top edge': string
  'Top left corner': string
  'Top right corner': string
  Zoom: string
}

/**
 * The Persian strings: what `LocaleProvider locale="fa-IR"` uses.
 *
 * @example
 * faUiStrings.Close // 'بستن'
 */
export const faUiStrings: UiStrings = {
  breadcrumb: 'مسیر صفحه',
  Close: 'بستن',
  'Command Palette': 'پالت دستورها',
  'Displays the mobile sidebar.': 'منوی کناری در نمای موبایل.',
  'Go to next page': 'رفتن به صفحهٔ بعد',
  'Go to previous page': 'رفتن به صفحهٔ قبل',
  Loading: 'در حال بارگذاری',
  More: 'بیشتر',
  'More pages': 'صفحه‌های بیشتر',
  Next: 'بعدی',
  'Next slide': 'اسلاید بعدی',
  pagination: 'صفحه‌بندی',
  Previous: 'قبلی',
  'Previous slide': 'اسلاید قبلی',
  'Search for a command to run...': 'دستوری برای اجرا جستجو کنید...',
  Sidebar: 'منوی کناری',
  'Toggle Sidebar': 'باز و بسته کردن منوی کناری',
  'Already in the list': 'در فهرست هست',
  Alpha: 'شفافیت',
  'Bottom edge': 'لبهٔ پایین',
  'Bottom left corner': 'گوشهٔ پایین چپ',
  'Bottom navigation': 'ناوبری پایین',
  'Bottom right corner': 'گوشهٔ پایین راست',
  Brightness: 'روشنایی',
  'Caps Lock is on': 'Caps Lock روشن است',
  'Choose file': 'انتخاب فایل',
  'Choose the month': 'انتخاب ماه',
  'Choose the year': 'انتخاب سال',
  carousel: 'اسلایدشو',
  Clear: 'پاک کردن',
  Collapsed: 'بسته شد',
  "Couldn't load. Try again.": 'بارگذاری نشد. دوباره امتحان کنید.',
  Decrease: 'کاهش',
  'Drop a file here': 'فایل را اینجا رها کنید',
  Expanded: 'باز شد',
  'Color code': 'کد رنگ',
  'Crop area': 'بخش برش',
  Empty: 'خالی',
  'Enter a whole date': 'تاریخ را کامل وارد کنید',
  'Enter a whole time': 'ساعت را کامل وارد کنید',
  Finish: 'پایان',
  Flip: 'قرینه کردن',
  'Go to next month': 'رفتن به ماه بعد',
  'Go to previous month': 'رفتن به ماه قبل',
  Hue: 'فام',
  Increase: 'افزایش',
  Invalid: 'نامعتبر',
  'No results': 'موردی پیدا نشد',
  'No room for more': 'جای بیشتری نیست',
  Notifications: 'اعلان‌ها',
  of: 'از',
  'Left edge': 'لبهٔ چپ',
  Options: 'گزینه‌ها',
  'Or choose one with the button below': 'یا با دکمهٔ زیر انتخاب کنید',
  'Pick a color from the screen': 'برداشتن رنگ از صفحه',
  'Pick a date': 'انتخاب تاریخ',
  'Pick a date range': 'انتخاب بازهٔ تاریخ',
  'Press Enter to add it': 'برای افزودن، اینتر را بزنید',
  Presets: 'رنگ‌های آماده',
  Remove: 'حذف',
  Removed: 'حذف شد',
  Resize: 'تغییر اندازه',
  Results: 'نتیجه‌ها',
  'Right edge': 'لبهٔ راست',
  Rotate: 'چرخاندن',
  Saturation: 'اشباع',
  'Search options': 'جستجو در گزینه‌ها',
  Selected: 'انتخاب‌شده',
  Skip: 'رد کردن',
  slide: 'اسلاید',
  'Show options': 'نمایش گزینه‌ها',
  'Show password': 'نمایش رمز عبور',
  'Starts at {start}, lasts {duration}': 'شروع در {start}، مدت {duration}',
  Today: 'امروز',
  '{value} of {max}': '{value} از {max}',
  '{value} of {max} stars': '{value} از {max} ستاره',
  'This date is not available': 'این تاریخ قابل انتخاب نیست',
  'This time is not available': 'این ساعت قابل انتخاب نیست',
  'Top edge': 'لبهٔ بالا',
  'Top left corner': 'گوشهٔ بالا چپ',
  'Top right corner': 'گوشهٔ بالا راست',
  Zoom: 'بزرگ‌نمایی',
}

/**
 * The English strings: shadcn's own text, the default, and the fallback for a language without its own.
 *
 * @example
 * enUiStrings.Close // 'Close'
 */
export const enUiStrings: UiStrings = Object.fromEntries(
  Object.keys(faUiStrings).map((key) => [key, key]),
) as UiStrings

/**
 * What the components read, with `React.use(UiStringsContext)`. Set by `LocaleProvider`; English
 * without one.
 *
 * @example
 * const strings = React.use(UiStringsContext)
 * <span className="sr-only">{strings.Close}</span>
 */
export const UiStringsContext = React.createContext<UiStrings>(enUiStrings)

/**
 * The strings the components use here.
 *
 * @example
 * const strings = useUiStrings()
 * strings.Close // 'Close', or 'بستن' under `LocaleProvider locale="fa-IR"`
 */
export function useUiStrings(): UiStrings {
  return React.use(UiStringsContext)
}
