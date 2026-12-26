# دسترس‌پذیری

`@bonyad/ui` در هر دو جهت راست‌به‌چپ و چپ‌به‌راست، در تم روشن و تیره و با پشتیبانی کامل از صفحه‌کلید، **WCAG 2.2 AA** را هدف گرفته است. همهٔ کامپوننت‌ها روی [Base UI](https://base-ui.com) ساخته شده‌اند و با بررسی خودکار `axe-core` در هر دو تم، تست واحد برای نقش‌ها و نام‌های ARIA و تست صفحه‌کلید در Chromium واقعی سنجیده می‌شوند.

## کارهایی که `@bonyad/ui` خودش انجام می‌دهد

### کنتراست رنگ مطابق WCAG AA

تم پیش‌فرض OKLCH بنیاد (`@bonyad/ui/styles.css`) کمبود کنتراست تم‌های خنثای معمول را جبران می‌کند تا در هر دو تم، متن به حد AA (‏`4.5:1`) و کنترل‌های غیرمتنی به `3:1` برسند:

- **حالت روشن:**
  - `--primary-foreground` روی `--primary`: ‏`5.10:1` (در hover ‏`6.16:1`)
  - `--primary` روی `--background`: ‏`4.78:1`
  - `--secondary-foreground` روی `--secondary`: ‏`16.6:1`
  - `--muted-foreground` روی `--muted`: ‏`5.26:1` (روی `--background` ‏`5.63:1`)
  - `--destructive` روی ته‌رنگ ملایم خودش: ‏`4.5:1+`
  - `--control-border-strong` (چک‌باکس و رادیو) روی سفید: ‏`3.64:1`
- **حالت تیره:**
  - `--primary-foreground` روی `--primary`: ‏`6.42:1`
  - `--primary` روی `--card`: ‏`6.13:1` (روی `--popover` ‏`5.75:1`)
  - `--muted-foreground` روی `--popover`: ‏`7.03:1`
  - `--destructive` روی ته‌رنگ ۲۰٪ خودش: ‏`4.9:1+`

در پنجره‌های شناور، `--popover` زیر `backdrop-filter` مات می‌ماند؛ پس کنتراست متن به چیزی که پشتش اسکرول می‌شود بستگی ندارد. اگر توکن‌های تم را در اپ عوض می‌کنید، همین جفت‌رنگ‌ها را دوباره با حد AA بسنجید.

### کاهش حرکت

`surfaces.css` به `@media (prefers-reduced-motion: reduce)` احترام می‌گذارد. وقتی کاربر حرکت کمتر بخواهد، کوچک شدن هنگام فشردن (`scale: none`) در دکمه‌ها، Toggle، لینک‌های صفحه‌بندی، چک‌باکس، رادیو، Switch و Slider خاموش می‌شود و مدت حرکت دستگیره‌ها به `0.01ms` می‌رسد.

### برچسب صفحه‌خوان به زبان اپ

وقتی اپ را داخل `LocaleProvider` از `@bonyad/ui/locale` (یا در پنل، `RavandProvider`) می‌گذارید، برچسب‌های آماده به زبان `locale` درمی‌آیند، نه بر اساس `dir`: دکمهٔ بستن دیالوگ (`Close` / `بستن`)، نشانگر بارگذاری (`Loading` / `در حال بارگذاری`)، لینک‌های صفحه‌بندی، کنترل‌های Carousel و دکمهٔ Sidebar در موبایل. متن انگلیسی و فارسی آماده است؛ برای زبان دیگر یا متن دلخواه، `strings` را به `LocaleProvider` (یا `uiStrings` را به `RavandProvider`) بدهید. همیشه `<html lang>` را مطابق محتوا بگذارید (مثلاً `en`، ‏`fa`، ‏`de`، ‏`ar`) تا صفحه‌خوان صدا و تلفظ درست را انتخاب کند. [زبان و جهت](/docs/persian) را ببینید.

### صفحه‌کلید در راست‌به‌چپ

بنیاد هر جا که رفتار صفحه‌کلید کتابخانهٔ اصلی در راست‌به‌چپ خراب می‌شد، آن را اصلاح کرده است:

- **[`Calendar`](/docs/ui/calendar) و [`JalaliCalendar`](/docs/ui/jalali-calendar):** فوکوس دنبال روز فعال DayPicker می‌رود (`ref` به `CalendarDayButton` می‌رسد) و کلیدهای جهت‌نما از جهت خواندن پیروی می‌کنند. در راست‌به‌چپ، `ArrowLeft` به روز بعد و `ArrowRight` به روز قبل می‌رود.
- **[`DatePicker`](/docs/ui/date-picker) و [`DateRangePicker`](/docs/ui/date-range-picker):** باز کردن با صفحه‌کلید، فوکوس را مستقیم روی روز انتخاب‌شده (یا امروز) می‌برد و بعد از بستن به دکمه برمی‌گرداند.
- **[`Carousel`](/docs/ui/carousel):** کلیدهای افقی در هر دو جهت از ترتیب دیداری اسلایدها پیروی می‌کنند.
- **[`NumberInput`](/docs/ui/number-input) و [`MoneyInput`](/docs/ui/money-input):** هنگام ویرایش وسط عددی که جداکنندهٔ هزارگان دارد، مکان‌نما پیش از کلید بعدی به جای درستش برمی‌گردد.
- **[`FileDropzone`](/docs/ui/file-dropzone):** ‏`<input type="file">` پنهان از ترتیب Tab بیرون است (`tabIndex={-1}`، ‏`aria-hidden`) و `id` به دکمهٔ دیدنی می‌رسد. فایل‌های انتخاب‌شده با `role="listitem"` داخل `ItemGroup` (‏`role="list"`) می‌آیند و هر کدام برچسب حذف خودشان را دارند.
- **[`Sidebar`](/docs/ui/sidebar):** با `Ctrl+B` / `Cmd+B` باز و بسته می‌شود.

## الگوهای ضروری در اپ شما

کامپوننت دسترس‌پذیر باز هم به معنای درست در کد اپ نیاز دارد. این الگوها همگی از بررسی‌های واقعی دسترس‌پذیری آمده‌اند.

### ۱. برای لینک داخل `Button`، ‏`nativeButton={false}` بدهید

[`Button`](/docs/ui/button) در Base UI به‌طور پیش‌فرض یک `<button>` واقعی است. هر وقت با `render` عنصری غیر از دکمه مثل `<a>`، ‏`<span>` یا `<Link>` روتر می‌گذارید، `nativeButton={false}` را اضافه کنید:

<!-- code 1 -->

بدون آن، ویژگی‌های مخصوص دکمه روی یک لینک می‌نشیند.

### ۲. برچسب، توضیح و خطا را با `Field` وصل کنید

همهٔ ورودی‌ها، از جمله `DatePicker`، ‏`NumberInput`، ‏`MoneyInput`، ‏`PasswordInput` و `FileDropzone`، را با `htmlFor` و `id` یکسان به [`FieldLabel`](/docs/ui/field) وصل کنید. وضعیت خطا را با `data-invalid` روی `Field` و `aria-invalid` روی خود کنترل نشان دهید و متن خطا را داخل `FieldError` بگذارید (که `role="alert"` دارد):

<!-- code 2 -->

### ۳. یک `<main>` و عنوان‌های روشن

- [`SidebarInset`](/docs/ui/sidebar) **خودش** عنصر `<main>` صفحه است. داخلش `<main>` دیگری نگذارید.
- وقتی صفحه بیش از یک `<nav>` دارد، به هر کدام نام روشن بدهید (`<nav aria-label="منوی اصلی">`).
- در هر صفحه فقط یک `<h1>` بگذارید، حتی در صفحهٔ خالی، ۴۰۴ و «دسترسی ندارید».

### ۴. دیالوگ، Popover و دکمهٔ آیکونی را نام‌گذاری کنید

- همیشه داخل [`Dialog`](/docs/ui/dialog) یک `DialogTitle` و داخل [`AlertDialog`](/docs/ui/alert-dialog) یک `AlertDialogTitle` بگذارید. اگر طراحی عنوان را نشان نمی‌دهد، به‌جای حذف آن `className="sr-only"` بدهید.
- به هر [`PopoverContent`](/docs/ui/popover) بدون عنوان، `aria-label` بدهید (مثلاً `<PopoverContent aria-label="گزینه‌های فیلتر">`).
- دکمه‌ای که فقط آیکون دارد همیشه `aria-label` می‌خواهد:

<!-- code 3 -->

### ۵. ‏Spinner داخل دکمه را `aria-hidden` کنید

[`Spinner`](/docs/ui/spinner) برای اینکه تنها هم کار کند، `role="status"` و یک `aria-label` به زبان اپ (`Loading` / `در حال بارگذاری`) دارد. داخل دکمه‌ای که خودش متن دارد، آن را از فناوری کمکی پنهان کنید و به‌جایش روی دکمه `aria-busy` بگذارید:

<!-- code 4 -->

### ۶. برای دکمه‌های دوحالته، برچسب ثابت و `aria-pressed`

برای دکمه‌های دوحالته مثل تغییر تم، فیلتر یا نمایش رمز، **یک** نام ثابت نگه دارید و وضعیت را با `aria-pressed` بگویید؛ با هر کلیک برچسب را عوض نکنید. [`PasswordInput`](/docs/ui/password-input) دقیقاً همین کار را می‌کند (`aria-label={toggleLabel}` و `aria-pressed={visible}`).

### ۷. چک‌باکس‌های انتخاب جدول برچسب می‌خواهند

در جدول یا فهرست قابل انتخاب، به [`Checkbox`](/docs/ui/checkbox) سرستون و هر ردیف یک `aria-label` روشن بدهید:

<!-- code 5 -->

## تست دسترس‌پذیری در اپ شما

دو لایه بررسی را کنار هم بگذارید تا مشکل پیش از انتشار پیدا شود:

### تست کامپوننت (Vitest و Testing Library)

عنصرها را با نقش و نامشان پیدا کنید (`getByRole`، ‏`getByLabelText`) و به‌جای کلیک روی عنصرهای داخلی، با `userEvent.tab()` و `userEvent.keyboard()` کار کنید:

<!-- code 6 -->

### بررسی کل صفحه (Playwright و `@axe-core/playwright`)

`axe-core` را در Chromium واقعی، در هر دو حالت روشن و تیره و با دیالوگ، منو و Popover باز اجرا کنید. رفتارهای صفحه‌کلیدی را هم که jsdom نمی‌تواند شبیه‌سازی کند (مثل جهت‌نماهای تقویم در راست‌به‌چپ) همان‌جا تست کنید:

<!-- code 7 -->

## قدم‌های بعدی

- راه‌اندازی `DirectionProvider`، ‏`LocaleProvider` و `<html lang dir>` را در [شروع کار](/docs/start) ببینید.
- توکن‌های رنگ OKLCH و استایل کاهش حرکت را در [استایل و تم](/docs/styling) ببینید.
- `LocaleProvider`، متن‌های آماده و ورودی‌های هماهنگ با زبان در [زبان و جهت](/docs/persian) توضیح داده شده‌اند.
- کامپوننت‌های دسترس‌پذیر فرم و پنجره‌ها: [Field](/docs/ui/field)، ‏[Dialog](/docs/ui/dialog) و [Popover](/docs/ui/popover).
