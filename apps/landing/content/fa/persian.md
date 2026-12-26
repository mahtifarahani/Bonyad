# زبان و جهت

`@bonyad/ui` و `@bonyad/ravand` با هر زبانی کار می‌کنند، راست‌به‌چپ یا چپ‌به‌راست. **جهت خواندن و زبان از هم جدا هستند:** `DirectionProvider` فقط چیدمان و جهت کلیدهای جهت‌نما را کنترل می‌کند و `LocaleProvider` متن‌های آمادهٔ کامپوننت‌ها، رقم‌ها، تقویم و واحد پول را.

قاعدهٔ داده در همهٔ زبان‌ها یکی است: **نمایش** به زبان کاربر است، ولی **داده** برای ماشین ساده می‌ماند (`number`، رشتهٔ ISO به شکل `"yyyy-MM-dd"`، ‏`Date` و `File[]`).

بدون پرووایدر، پیش‌فرض انگلیسی (`en-US`) و چپ‌به‌راست است. متن انگلیسی و فارسی آماده است و فارسی توجه ویژه‌ای گرفته: تقویم جلالی، عدد به حروف و فونت YekanBakh. هر زبان دیگری با قالب‌بندی `Intl` و واژه‌نامهٔ `strings` خودش کار می‌کند.

## جدایی زبان از جهت

### `DirectionProvider`

اپ را داخل [`DirectionProvider`](/docs/ui/direction) از `@bonyad/ui/direction` بگذارید و پراپ `direction` را با `<html dir>` یکی نگه دارید:

<!-- code 1 -->

`DirectionProvider` جهت خواندن Base UI را تعیین می‌کند و کامپوننت‌های وابسته به جهت مثل [`Calendar`](/docs/ui/calendar)، ‏[`Carousel`](/docs/ui/carousel)، ‏[`Sidebar`](/docs/ui/sidebar)، ‏[`Sheet`](/docs/ui/sheet) و [`Toaster`](/docs/ui/sonner) را هماهنگ نگه می‌دارد:

- **[`Calendar`](/docs/ui/calendar):** کلیدهای جهت‌نما از جهت خواندن پیروی می‌کنند (در راست‌به‌چپ، `ArrowLeft` به روز بعد می‌رود).
- **[`Carousel`](/docs/ui/carousel):** جهت اسکرول، کلیدها و جهت فلش‌ها تنظیم می‌شود.
- **[`Sidebar`](/docs/ui/sidebar) و [`Sheet`](/docs/ui/sheet):** به‌طور پیش‌فرض `Sidebar` در ابتدای خط (راست در راست‌به‌چپ، چپ در چپ‌به‌راست) و `Sheet` در انتهای خط قرار می‌گیرد.

`DirectionProvider` هیچ‌وقت متن، رقم، واحد پول یا تقویم را عوض نمی‌کند. پیش‌فرض `direction` مقدار `"ltr"` است.

### `LocaleProvider` و `useLocale`

اپ را داخل `LocaleProvider` از `@bonyad/ui/locale` بگذارید تا `locale` (استاندارد BCP 47)، ‏`currency` (استاندارد ISO 4217، اختیاری) و `strings` (‏`Partial<UiStrings>`، اختیاری) تعیین شود. `<html lang>` را با `locale` هماهنگ نگه دارید:

<!-- code 2 -->

در زبان‌های دیگر، رقم‌ها، جداکننده‌ها، نام ماه‌ها، روز اول هفته و نماد پول از `Intl` می‌آید. برای متن‌های آمادهٔ کامپوننت‌ها `strings` خودتان را بدهید؛ هر کلیدی که ندهید انگلیسی می‌ماند:

<!-- code 3 -->

اگر بخشی از صفحه زبان یا واحد پول دیگری دارد، یک `LocaleProvider` داخل دیگری بگذارید. داخل کامپوننت‌ها با `useLocale()` مقدارها را همان‌طور قالب‌بندی کنید که ورودی‌های بنیاد می‌کنند:

<!-- code 4 -->

### در پنل روند (`RavandProvider`)

`RavandProvider` هر دو پرووایدر `DirectionProvider` و `LocaleProvider` را خودش می‌گذارد. پیش‌فرضش `locale="en-US"` و `dir={localeDirection(locale)}` (یعنی `"ltr"`) است:

<!-- code 5 -->

### تغییر زبان هنگام اجرا

با `localeDirection(locale)` از `@bonyad/ui/lib/locale` جهت `'rtl'` یا `'ltr'` را از کد زبان بگیرید و `document.documentElement.lang`، ‏`document.documentElement.dir`، ‏`DirectionProvider` و `LocaleProvider` را با هم عوض کنید:

<!-- code 6 -->

`lang` فونت مناسب خط و صدای صفحه‌خوان را تعیین می‌کند، و `dir` و `DirectionProvider` چیدمان و جای پنجره‌های شناور را برمی‌گردانند. برای مقدارهایی که ذاتاً چپ‌به‌راست‌اند (ایمیل، شمارهٔ تلفن، کلید API، کد کالا) در صفحهٔ راست‌به‌چپ، روی خود ورودی یا متن `dir="ltr"` بگذارید.

### انتخاب رقم یا تقویم در کد زبان

با افزونه‌های یونیکد در BCP 47 می‌توانید بدون تغییر زبان، تقویم (`ca`) یا دستگاه رقم (`nu`) دیگری انتخاب کنید:

<!-- code 7 -->

### متن‌های آمادهٔ UI (‏`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` این‌ها را export می‌کند: `UiStrings`، ‏`enUiStrings`، ‏`faUiStrings`، ‏`UiStringsContext` و `useUiStrings()`. ‏`LocaleProvider` برای زبان‌های `fa-*` از `faUiStrings` و برای بقیه از `enUiStrings` استفاده می‌کند و `strings` شما را روی آن می‌گذارد.

### فونت بر اساس خط

`theme.css` بر اساس `lang` (نه `dir`) به زبان‌های خط عربی (`fa`، ‏`ar`، ‏`ur`، ‏`ckb`، ‏`ps`، ‏`sd`، ‏`ug`) فونت `--ui-font-fa` (‏YekanBakh) و به بقیه `--ui-font-en` (‏Inter یا فونت سیستم) می‌دهد. برای خطی که هیچ‌کدام پوشش نمی‌دهند (مثل ژاپنی)، بعد از import کردن `@bonyad/ui/styles.css` از `:lang(...)` استفاده کنید:

<!-- code 8 -->

### محدودیت‌ها

- **ترجمه:** فقط متن انگلیسی و فارسی همراه `@bonyad/ui` و `@bonyad/ravand` است. هر زبان دیگری `strings` خودش (و در روند `uiStrings`) را می‌آورد؛ کلیدهای نداده انگلیسی می‌مانند.
- **تقویم:** ‏`DatePicker` و `DateRangePicker` جدول ماه جلالی (`persian`) یا میلادی دارند. تقویم‌هایی که جدول ندارند (مثل هجری قمری یا عبری) میلادی نمایش داده می‌شوند تا تقویم و متن تاریخ با هم یکی باشند.

## کامپوننت‌های هماهنگ با زبان

این کامپوننت‌ها به سبک shadcn نوشته شده‌اند و مثل بقیه از مسیر خودشان import می‌شوند.

| کامپوننت                                        | مسیر import                    | مقدار                                              |
| ----------------------------------------------- | ------------------------------ | -------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | پرووایدر و هوک                                     |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO به شکل `"yyyy-MM-dd"` \| `null`                |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`          |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (همان `selected` / `onSelect` در DayPicker) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                   |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                   |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                   |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (همان `value` / `onChange`)               |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                           |

همهٔ این ورودی‌ها یک قرارداد دارند:

- **کنترل‌شده یا کنترل‌نشده:** ‏`value` / `defaultValue` / `onValueChange` (به‌جز `PasswordInput` که همان `value` / `defaultValue` / `onChange` معمول `<input>` را دارد).
- **پراپ‌ها به عنصر فوکوس‌پذیر می‌رسند:** ‏`id` (برای `FieldLabel htmlFor`)، ‏`name`، ‏`aria-invalid`، ‏`onBlur` و `disabled` داخل [`Field`](/docs/ui/field) مثل ورودی معمولی کار می‌کنند.
- **اعتبارسنجی در اسکیما:** کامپوننت‌ها قواعد کاری مثل کمینه و بیشینه، حجم فایل یا اجباری بودن را اعمال نمی‌کنند؛ آن‌ها را در اسکیمای فرم (مثلاً Zod) بنویسید.

### `DatePicker` و `DateRangePicker`

هر دو برای تقویم، نام ماه‌ها و روزها، رقم‌ها و روز اول هفته از `LocaleProvider` پیروی می‌کنند (`۱۰ آذر ۱۴۰۵` در `fa-IR`، ‏`Dec 1, 2026` در `en-US`، ‏`1. Dez. 2026` در `de-DE`). در همهٔ حالت‌ها `value` و `onValueChange` رشتهٔ ISO بدون مشکل منطقهٔ زمانی (`"2026-12-01"`) یا `null` هستند (برای بازه `{ from, to? }`).

- پیش‌فرض `placeholder` از `UiStrings` می‌آید (`Pick a date` / `'انتخاب تاریخ'`؛ `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- `DateRangePicker` در دسکتاپ دو ماه کنار هم و در موبایل یک ماه نشان می‌دهد. پیش‌فرض `rangeSeparator` مقدار `' – '` است (در فارسی `' تا '`).
- `calendarProps` هر پراپ تقویم را می‌گیرد (مثل `disabled={{ after: new Date() }}` یا `captionLayout="dropdown"`).
- با باز شدن، فوکوس مستقیم روی روز انتخاب‌شده (یا امروز) می‌رود.

<!-- code 9 -->

### `NumberInput`، ‏`NumberStepper` و `useNumberInput`

این‌ها روی `useNumberField` از [raqam](https://github.com/47vigen/raqam) ساخته شده‌اند و با `Input` خود shadcn (برای `NumberStepper` با `InputGroup`) نمایش داده می‌شوند. در هر زبانی رقم فارسی (`۰–۹`)، عربی (`٠–٩`) و لاتین (`0–9`) می‌گیرند، رقم و جداکننده را مطابق `LocaleProvider` (یا `locale` خود ورودی) نشان می‌دهند و یک `number` (یا وقتی خالی است `null`) برمی‌گردانند.

- `grouping`: هنگام تایپ جداکنندهٔ هزارگان می‌گذارد (`1,250,000` در `en-US`، ‏`1.250.000` در `de-DE`، ‏`۱٬۲۵۰٬۰۰۰` در `fa-IR`) و جای مکان‌نما را نگه می‌دارد.
- `decimal`: بخش اعشاری را مجاز می‌کند و `inputMode` را از `'numeric'` به `'decimal'` می‌برد.
- `min`، ‏`max`، ‏`step`: کلیدهای ArrowUp و ArrowDown به اندازهٔ `step` تغییر می‌دهند (با Shift ده برابر) و در مرزها می‌ایستند؛ عدد تایپ‌شدهٔ بیرون از بازه با خروج از فیلد به مرز برمی‌گردد.
- `useNumberInput` هم export شده تا همین رفتار را در `<input>` خودتان به کار ببرید.

<!-- code 10 -->

### `MoneyInput`

`useNumberInput` داخل [`InputGroup`](/docs/ui/input-group)، با `grouping` روشن و واحد پول در انتهای خط.

- پیش‌فرض `unit` نماد `currency` در `LocaleProvider` است (مثلاً `€` برای `EUR` و `$` برای `USD`)؛ در فارسی اگر `currency` نداده باشید `'تومان'`، و در غیر این دو حالت هیچ. برای برچسب دلخواه یا `React.ReactNode`، ‏`unit` را بدهید.
- واحدهایی که سنت دارند خودشان `decimal` را روشن می‌کنند (`decimal={false}` خاموشش می‌کند).

<!-- code 11 -->

### `PasswordInput`

یک [`InputGroup`](/docs/ui/input-group) با `<input>` رمز به‌صورت `dir="ltr"` و دکمهٔ نمایش و پنهان کردن با `aria-pressed`.

- `toggleLabel` برچسب دسترس‌پذیر دکمه را عوض می‌کند (پیش‌فرض `UiStrings['Show password']`).
- پراپ‌های معمول `<input>` را دارد (`value`، ‏`defaultValue`، ‏`onChange`، ‏`autoComplete`).

### `FileDropzone`

جای رها کردن فایل و فهرست فایل‌های انتخاب‌شده، ساخته‌شده با [`Empty`](/docs/ui/empty) و [`Item`](/docs/ui/item). ورودی فایل مرورگر پنهان است (`tabIndex={-1}`، ‏`aria-hidden`) و `id` به دکمه‌ای می‌رسد که با صفحه‌کلید در دسترس است.

- `value` / `defaultValue` / `onValueChange`: ‏`File[]`
- `accept`، ‏`multiple` (پیش‌فرض `false`)، ‏`disabled`
- برچسب‌های پیش‌فرض (`title`، ‏`description`، ‏`buttonLabel`، ‏`removeLabel`) از `UiStrings` در `LocaleProvider` می‌آیند و حجم فایل با `Intl.NumberFormat` به زبان فعال نوشته می‌شود (`12 kB` در `en-US`، ‏`۱۲ کیلوبایت` در `fa-IR`).

## ابزارهای قالب‌بندی زبان (`@bonyad/ui/lib/locale`)

داخل کامپوننت‌های React از `useLocale()` در `@bonyad/ui/locale` استفاده کنید. بیرون از React (نمودار، سرور، تست) از `@bonyad/ui/lib/locale` بگیرید:

| تابع               | امضا                                                                              | نمونهٔ خروجی                                                                         |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`، ‏`localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`، ‏`moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **چرا `parseISODate` و `toISODate` مهم‌اند:** در جاوااسکریپت `new Date('2026-12-01')` نیمه‌شب UTC است و در منطقه‌های زمانی منفی یک روز عقب می‌افتد. `formatDate`، ‏`DatePicker`، ‏`DateRangePicker`، ‏`parseISODate` و `toISODate` همیشه `yyyy-MM-dd` را به وقت محلی می‌خوانند تا روز انتخاب‌شده جابه‌جا نشود.

## پشتیبانی فارسی

فارسی متن آماده (`faUiStrings` و `faRavandStrings`)، فونت YekanBakh، تقویم جلالی و ابزارهای مخصوص خودش را دارد.

### `JalaliCalendar`

[`Calendar`](/docs/ui/calendar) با `@daypicker/persian`: نام فارسی ماه‌ها و روزها، رقم فارسی (`numerals="arabext"`)، شروع هفته از شنبه و `dir="rtl"` به‌طور پیش‌فرض. همهٔ پراپ‌های `react-day-picker` کار می‌کنند و تاریخ ورودی و خروجی همان `Date` جاوااسکریپت است.

<!-- code 12 -->

### ابزارهای مخصوص فارسی (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` برای اپ‌های فقط فارسی و کارهای مخصوص فارسی است (همیشه با `fa-IR`، به‌علاوهٔ `numberToWords` و `parseJalaliDate`):

| تابع              | امضا                                                                                | نمونهٔ خروجی                                             |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (‏`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`، ‏`isISODate`، ‏`toISODate` و `parseISODate` از `@bonyad/ui/lib/persian` هم در دسترس‌اند.

## موبایل و تغییر برچسب در یک بخش

برای رفتاری که باید زیر ۷۶۸ پیکسل عوض شود از `useIsMobile` استفاده کنید. در رندر اول `false` می‌دهد و بعد در یک effect اندازهٔ صفحه را می‌خواند. برای چیدمان از CSS واکنش‌گرا استفاده کنید تا اولین نمایش نپرد.

برای عوض کردن برچسب‌های آماده در یک کامپوننت یا بخش، بدون تغییر زبان بیرونی، یک `LocaleProvider` با `strings` دورش بگذارید:

<!-- code 13 -->

## قدم‌های بعدی

- فونت بر اساس خط و کلاس‌های منطقی را در [استایل و تم](/docs/styling) بخوانید.
- قواعد صفحه‌کلید و صفحه‌خوان در دو جهت را در [دسترس‌پذیری](/docs/accessibility) ببینید.
- صفحهٔ کامپوننت‌ها: [Date Picker](/docs/ui/date-picker)، ‏[Money Input](/docs/ui/money-input) و [File Dropzone](/docs/ui/file-dropzone).
