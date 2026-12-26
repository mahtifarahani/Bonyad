# استایل و تم

`@bonyad/ui` کامپوننت‌ها را با Tailwind CSS v4، متغیرهای CSS با رنگ OKLCH و [tailwind-variants](https://www.tailwind-variants.org) استایل می‌دهد. همه چیز با یک import می‌آید (`@bonyad/ui/styles.css`): پالت روشن و تیره با الهام از HeroUI، سطح‌های لایه‌لایه، فونت بر اساس خط، حس فشردن دکمه‌ها و کنتراست WCAG AA.

## ساختار `@bonyad/ui/styles.css`

وقتی `@bonyad/ui/styles.css` را در CSS ورودی اپ import می‌کنید، لایه‌های داخلی به ترتیب بارگذاری می‌شوند:

<!-- code 1 -->

داخل پکیج، این فایل از این‌ها ساخته شده است:

1. **`globals.css`**: ‏`tailwindcss`، ‏`tw-animate-css` و `shadcn/tailwind.css` را import می‌کند، `@custom-variant dark (&:is(.dark *));` را تعریف می‌کند و متغیرهای معنایی را به توکن‌های `@theme inline` در Tailwind وصل می‌کند.
2. **`fonts.css`**: فونت متغیر `YekanBakh` را معرفی می‌کند (`YekanBakh-VF.woff2`، وزن `100 900`، ‏`font-display: swap`).
3. **`theme.css`**: تنها فایل برند. پالت OKLCH روشن (`:root:not(.dark)`) و تیره (`.dark`)، سطح‌ها، گردی گوشه، سایه، منحنی حرکت و فونت‌ها (`--ui-font-fa`، ‏`--ui-font-en`) در آن است.
4. **`surfaces.css`**: ریزه‌کاری کامپوننت‌ها با وزن صفر (`:where(...)`) داخل `@layer components`: کوچک شدن هنگام فشردن، درخشش ملایم دکمهٔ اصلی، سایهٔ دیالوگ، شیشهٔ مات پنجره‌های شناور، حرکت فنری Switch و Slider و حالت `prefers-reduced-motion`.
5. **`cursor.css`**: ‏`cursor: pointer` را به عنصرهای تعاملی فعال برمی‌گرداند (`button`، ‏`[role="button"]`، تب‌ها، آیتم‌های منو، چک‌باکس، رادیو، Switch، ‏Combobox، ‏`label[for]`، ‏`summary`، ‏`select`)، چون Tailwind v4 آن را روی دکمه‌ها `cursor: default` می‌کند.
6. **`@source '../'`**: به Tailwind CSS v4 می‌گوید کلاس‌های کامپوننت‌های `@bonyad/ui` را خودش پیدا کند.

چون همهٔ قاعده‌های `surfaces.css` با `:where(...)` داخل `@layer components` هستند، هر کلاس Tailwind که با `className` بدهید (`@layer utilities`) بدون درگیری روی آن‌ها می‌نشیند.

## توکن‌های معنایی رنگ

به‌جای مقدار hex، ‏`oklch(...)` یا رنگ خام پالت Tailwind (‏`bg-blue-500`، ‏`text-emerald-600`)، از کلاس‌های معنایی استفاده کنید: `bg-background`، ‏`bg-card`، ‏`text-muted-foreground`، ‏`border-border`، ‏`bg-primary`.

### پالت و سطح‌ها

بنیاد سطح‌ها را پله‌پله بالا می‌آورد تا در هر دو تم خوب از هم جدا شوند:

- **حالت روشن:** زمینهٔ سرد و ملایم (`--background`) ← کارت، ورودی و پنجرهٔ سفید (`--card`، ‏`--field-surface`، ‏`--popover`) با خط دور نازک و سایهٔ نرم چندلایه.
- **حالت تیره:** زمینهٔ عمیق (`--background`) ← کارت روشن‌تر (`--card`) ← پنجرهٔ بالاتر (`--popover`)، هر کدام با خط دور نازک و یک پیکسل روشنایی در لبهٔ بالا.

| توکن                     | نمونهٔ کلاس                   | روشن (`:root:not(.dark)`) | تیره (`.dark`)           | کاربرد                                 |
| ------------------------ | --------------------------- | ------------------------- | ------------------------ | -------------------------------------- |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`  | `oklch(0.125 0.006 260)` | زمینهٔ صفحه                             |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | متن اصلی                               |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`            | `oklch(0.165 0.007 260)` | کارت و پنل برجسته                      |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | متن داخل کارت                          |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`            | `oklch(0.2 0.008 260)`   | دیالوگ، منو، Popover                   |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | متن داخل پنجره‌ها                       |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`  | `oklch(0.66 0.18 256)`   | آبی برند                               |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`            | `oklch(0.125 0.006 260)` | متن روی رنگ اصلی                       |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`  | `oklch(0.24 0.009 260)`  | سطح خنثای ملایم (`variant="secondary"`) |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | متن روی سطح خنثا                       |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`  | `oklch(0.215 0.008 260)` | پرکنندهٔ کم‌رنگ و نوارها                 |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`    | `oklch(0.71 0.01 260)`   | متن فرعی و راهنما (کنتراست AA)         |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`  | `oklch(0.25 0.01 260)`   | زمینهٔ hover و آیتم فعال                |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | متن روی accent                         |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`   | `oklch(0.72 0.17 22)`    | خطا و کار مخرب (کنتراست AA)            |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`    | `oklch(0.77 0.18 152)`   | انجام‌شده، تأییدشده                     |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`    | `oklch(0.82 0.155 75)`   | نیازمند توجه                           |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`   | `oklch(0.77 0.125 235)`  | در حال انجام، خبر خنثا                 |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`  | `oklch(1 0 0 / 8%)`      | خط جداکننده و دور کارت                 |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`   | `oklch(1 0 0 / 12%)`     | خط دور ورودی                           |
| `--ring`                 | `ring-ring`                 | `var(--primary)`          | `var(--primary)`         | حلقهٔ فوکوس                             |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`  | `oklch(0.14 0.007 260)`  | زمینهٔ Sidebar                          |

کنار توکن‌های معمول shadcn، ‏`theme.css` توکن‌هایی برای کنترل‌ها هم دارد که کامپوننت‌ها از آن‌ها استفاده می‌کنند:

- `--primary-hover`: رنگ hover دکمهٔ اصلی
- `--field-surface`: زمینهٔ فیلد (روشن `oklch(1 0 0)`، تیره `oklch(1 0 0 / 3.5%)`)
- `--input-hover`: رنگ خط دور ورودی و دکمهٔ outline در hover
- `--control-border-strong`: خط دور چک‌باکس و رادیو با کنتراست بیش از 3:1
- `--control-track`: زمینهٔ Switch خاموش و Slider
- `--overlay-scrim`: پردهٔ پشت دیالوگ و Drawer (روشن `oklch(0.2 0.015 260 / 24%)`، تیره `oklch(0 0 0 / 55%)`)

### رنگ‌های وضعیت

`--success` (انجام‌شده، تأییدشده)، `--warning` (نیازمند توجه)، `--info` (در حال انجام) و `--destructive` (خطا، حذف) معنا دارند و هیچ‌وقت تزئینی نیستند. هر کدام در هر دو تم کنتراست AA دارند. نسخهٔ روشن‌تر `-soft` هر رنگ (`bg-success-soft/16`) برای ته‌رنگ Badge و Alert است؛ همیشه با شفافیت و هیچ‌وقت برای متن. [`Button`](/docs/ui/button)، ‏[`Badge`](/docs/ui/badge) و [`Alert`](/docs/ui/alert) این رنگ‌ها را با `color` می‌گیرند که از شکل ظاهری (`variant`: ‏`default` پر، `secondary` ملایم، `outline`، ‏`ghost`، ‏`link`) جداست، پس می‌توانید این دو را ترکیب کنید. وضعیت‌های کارتان را به یک `color` وصل کنید:

<!-- code 2 -->

## گذاشتن برند خودتان

برای رنگ برند یا گردی گوشهٔ خودتان، متغیرهای CSS را **بعد از** `@import '@bonyad/ui/styles.css';` بازنویسی کنید.

دقت کنید که `theme.css` رنگ‌های روشن را داخل `:root:not(.dark)` می‌گذارد، نه `:root` ساده. چون وزن `:root:not(.dark)` از `.dark` بیشتر است، رنگ روشن را داخل `:root:not(.dark)` و رنگ تیره را داخل `.dark` بنویسید تا تغییر حالت روشن، حالت تیره را خراب نکند:

<!-- code 3 -->

`--success`، ‏`--warning`، ‏`--info` و `--destructive` هم به همین شکل عوض می‌شوند. در حالت روشن، نسخهٔ `-soft` هر کدام را هم عوض کنید (`--success-soft`: همان رنگ، روشن‌تر).

مقدارها را با `oklch(...)` بنویسید و کنتراست WCAG AA را بررسی کنید: دست‌کم `4.5:1` برای متن روی `--primary` و برای لینک `--primary` روی `--background` و `--card`. عددهای دقیق در [دسترس‌پذیری](/docs/accessibility) است.

## حالت تیره

حالت تیره با کلاس `.dark` روی `<html>` فعال می‌شود (`@custom-variant dark (&:is(.dark *));`). آن را با `document.documentElement.classList.toggle('dark', isDark)` عوض کنید یا به `next-themes` وصل کنید (که [`Toaster`](/docs/ui/sonner) هم از آن می‌خواند):

<!-- code 4 -->

## تایپوگرافی و فونت بر اساس خط

بنیاد دو فونت آماده روی `:root` دارد:

- `--ui-font-fa`: ‏`'YekanBakh', ui-sans-serif, system-ui, ...` (‏YekanBakh داخل `@bonyad/ui` است و فقط وقتی لازم باشد دانلود می‌شود)
- `--ui-font-en`: ‏`'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif` (اگر به‌جای فونت سیستم Inter می‌خواهید، خودتان بارگذاری‌اش کنید)

فونت فعال (`--ui-font-sans`) بر اساس خط زبان در ویژگی **`lang`** عوض می‌شود (`:lang(fa, ar, ur, ckb, ps, sd, ug)` فونت `--ui-font-fa` و هر `[lang]` دیگر `--ui-font-en` می‌گیرد)، **نه** `dir`. این انتخاب عمدی است:

- `<span lang="en">API Key</span>` داخل صفحهٔ فارسی یا عربی خودش با `--ui-font-en` نمایش داده می‌شود.
- `<Input dir="ltr" />` برای شماره تلفن یا کد یک‌بارمصرف در صفحهٔ `<html lang="fa">` همان فونت فارسی را نگه می‌دارد و ظاهرش نمی‌پرد.

برای عوض کردن یکی از این دو، فایل فونت را بارگذاری و `--ui-font-fa` یا `--ui-font-en` را روی `:root` بازنویسی کنید. برای خط سوم (مثل ژاپنی) مستقیم از `:lang(...)` استفاده کنید:

<!-- code 5 -->

`--font-sans` یا `--ui-font-sans` را مستقیم روی `:root` بازنویسی **نکنید**: ‏Tailwind با `@theme inline` مقدار `--font-sans` را در کلاس‌ها می‌گذارد و `--ui-font-sans` در هر قاعدهٔ `:lang(...)` دوباره تعیین می‌شود.

اندازهٔ متن هم بر اساس خط `lang` فرق دارد. زبان‌های خط عربی (`fa`، ‏`ar`، ‏`ur`، ‏`ckb`، ‏`ps`، ‏`sd`، ‏`ug`) `text-xs` سیزده‌پیکسلی، خط‌های بلندتر (`text-sm` با 14/22px به‌جای 14/20px) و بدون فاصلهٔ بین حروف دارند، چون فاصله حروف چسبان را از هم جدا می‌کند. زبان‌های دیگر پیش‌فرض Tailwind را دارند. کلاس‌های `text-sm`، ‏`leading-snug` و `tracking-tight` در همهٔ زبان‌ها کار می‌کنند. برای تغییر یک اندازه، توکنش (مثلاً `--text-sm`) را روی `:root` بگذارید.

## گردی گوشه، سایه و حرکت

`theme.css` توکن‌های معنایی گردی، سایه و حرکت را مستقیم به کلاس‌های Tailwind وصل می‌کند:

- **گردی:** ‏`--radius` (‏`0.875rem`)، ‏`--radius-sm` (‏`0.5rem`)، ‏`--radius-md` (‏`0.625rem`)، ‏`--radius-lg` (‏`0.875rem`)، ‏`--radius-xl` (‏`1rem`)، ‏`--radius-2xl` (‏`1.25rem`) و `--field-radius` (‏`var(--radius-md)`).
- **سایه:**
  - `shadow-xs` ← `--shadow-field` (ورودی‌ها و دکمهٔ outline)
  - `shadow-sm` ← `--shadow-surface` (کارت و پنل)
  - `shadow-md` ← `--shadow-overlay` (‏Popover، منو، Tooltip)
  - `shadow-lg` ← `--shadow-overlay-lg` (دیالوگ، دیالوگ تأیید، Drawer)
  - `--shadow-primary`: سایهٔ رنگی ملایم با روشنایی لبهٔ بالا برای دکمهٔ اصلی
- **حرکت:**
  - `--ease-smooth`: ‏`cubic-bezier(0.22, 1, 0.36, 1)` (حرکت پیش‌فرض Tailwind، ‏`180ms`)
  - `--ease-spring`: ‏`cubic-bezier(0.34, 1.36, 0.64, 1)` (دستگیرهٔ Switch و Slider)
  - `--ui-press-scale`: ‏`0.97` (کوچک شدن ملایم دکمه، Toggle و لینک صفحه‌بندی هنگام فشردن)

پنجره‌های شناور (`PopoverContent`، ‏`SelectContent`، ‏`DropdownMenuContent`، ‏`ComboboxContent`، ‏`HoverCardContent` و زیرمنوها) اگر مرورگر پشتیبانی کند، خودشان زمینهٔ شیشهٔ مات می‌گیرند (`backdrop-filter: blur(18px) saturate(160%)`) و `--popover` مات می‌ماند تا کنتراست متن قابل پیش‌بینی باشد. کوچک شدن هنگام فشردن و حرکت‌های فنری در `@media (prefers-reduced-motion: reduce)` خودشان خاموش می‌شوند.

## نوشتن استایل با `tailwind-variants`

به‌جای `class-variance-authority`، ‏`clsx`، ‏`tailwind-merge` یا `@/lib/utils` محلی، از `cn` و `tv` در `tailwind-variants` استفاده کنید:

<!-- code 6 -->

[`Button`](/docs/ui/button) و [`Toggle`](/docs/ui/toggle) شکل تابعی `className={(state) => ...}` در Base UI را هم می‌پذیرند؛ بنیاد اول تابع را اجرا می‌کند و نتیجه را به `tv` می‌دهد.

## چیدمان دوجهته با کلاس‌های منطقی

در چیدمان و کامپوننت‌ها هیچ‌وقت کلاس فیزیکی چپ و راست ننویسید. ‏Tailwind CSS v4 کلاس‌های منطقی دارد که بین `dir="rtl"` و `dir="ltr"` خودشان برمی‌گردند:

| ننویسید (فیزیکی)               | بنویسید (منطقی)                | معنا                           |
| ------------------------------ | ------------------------------ | ------------------------------ |
| `ml-*`، ‏`mr-*`                 | `ms-*`، ‏`me-*`                 | فاصلهٔ بیرونی ابتدا و انتهای خط |
| `pl-*`، ‏`pr-*`                 | `ps-*`، ‏`pe-*`                 | فاصلهٔ داخلی ابتدا و انتهای خط  |
| `left-*`، ‏`right-*`            | `start-*`، ‏`end-*`             | جای عنصر از ابتدا و انتهای خط  |
| `border-l`، ‏`border-r`         | `border-s`، ‏`border-e`         | خط دور در ابتدا و انتهای خط    |
| `rounded-l-*`، ‏`rounded-r-*`   | `rounded-s-*`، ‏`rounded-e-*`   | گردی گوشه‌های ابتدا و انتهای خط |
| `rounded-tl-*`، ‏`rounded-tr-*` | `rounded-ss-*`، ‏`rounded-se-*` | گوشه‌های بالا                    |
| `rounded-bl-*`، ‏`rounded-br-*` | `rounded-es-*`، ‏`rounded-ee-*` | گوشه‌های پایین                  |
| `text-left`، ‏`text-right`      | `text-start`، ‏`text-end`       | چینش متن در جهت خواندن         |

### آیکون‌های جهت‌دار و متن چپ‌به‌راست

- **آیکون‌های جهت‌دار** (فلش «بعدی» یا «بازگشت»): یا از کامپوننت‌هایی استفاده کنید که خودشان آن را برمی‌گردانند (مثل [`Calendar`](/docs/ui/calendar)، ‏[`Carousel`](/docs/ui/carousel) و [`Pagination`](/docs/ui/pagination))، یا روی آیکون خودتان `rtl:rotate-180` بگذارید.
- **متن چپ‌به‌راست در صفحهٔ راست‌به‌چپ:** ایمیل، URL، شماره تلفن، کد رهگیری و تکه‌کد را داخل `dir="ltr"` بگذارید.

<!-- code 7 -->

## قدم‌های بعدی

- `LocaleProvider`، ورودی‌های هماهنگ با زبان و ابزارهای فارسی: [زبان و جهت](/docs/persian).
- کنتراست و حرکت مطابق WCAG 2.2 AA: [دسترس‌پذیری](/docs/accessibility).
- کامپوننت‌های آماده مثل [Button](/docs/ui/button)، ‏[Card](/docs/ui/card) و [Badge](/docs/ui/badge).
