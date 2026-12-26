# شروع کار

یک فرم سفارش بسازید با فیلدهای مشترک، اعتبارسنجی، انتخاب تاریخ هماهنگ با زبان و دکمهٔ تغییر زبان. وقتی کار کرد، `@bonyad/ravand` را اضافه کنید تا به یک [پنل ادمین کامل با روند](/docs/panel) برسید.

اپ React دارید؟ [پکیج‌ها را نصب کنید](#2-install-bonyad-ui-and-tailwind-css-v4) و همان پروژه را نگه دارید. اگر تیمتان از قبل بنیاد دارد، مستقیم به [مثال فرم](#6-build-your-first-form) بروید یا [به انتقالی که شروع شده بپیوندید](/docs/adoption).

## کدام پکیج‌ها را لازم دارید؟

دو پکیج داخل اپ شما می‌روند و دو پکیج ابزار توسعه‌اند (هر چهار پکیج یک شمارهٔ نسخه دارند):

- **ساخت سایت یا اپ:** با `@bonyad/ui` شروع کنید. اگر با دستیار هوش مصنوعی کد می‌زنید (Claude Code، ‏Cursor، ‏Codex و…)، `@bonyad/ui-mcp` را هم به تنظیمات MCP آن اضافه کنید. اپ شما بدون آن هم اجرا می‌شود، و نصب پکیج MCP تا وقتی تنظیم نشود اثری ندارد.
- **ساخت پنل ادمین:** `@bonyad/ravand` را کنار `@bonyad/ui` نصب کنید؛ مسیرها، جدول‌ها، فرم‌ها، لایه‌ها و دیالوگ‌ها را به آن اضافه می‌کند. `@bonyad/ravand-mcp` هم CLI و سرور MCP آن است. پنل از هر دو پکیج استفاده می‌کند، پس برای دستیار هوش مصنوعی **هر دو** سرور `@bonyad/ui-mcp` و `@bonyad/ravand-mcp` را تنظیم کنید (`@bonyad/ravand-mcp` کامپوننت‌های UI را ندارد). [ساخت پنل ادمین](/docs/panel) و [ایجنت‌ها، سرورهای MCP، ‏CLI و Sketch](/docs/agents) را ببینید.

## پیش‌نیازها

- **Node.js** نسخهٔ 24 (برای راه‌اندازی Vite زیر پیشنهاد می‌شود)
- **React** نسخهٔ 19 (‏`react` و `react-dom` با `^19.0.0`)
- **Tailwind CSS** نسخهٔ 4 (‏`tailwindcss` با `^4.3.0`)

## ۱. ساخت اپ Vite با React و TypeScript

اگر پروژه‌ای ندارید، با Vite بسازید:

<!-- code 1 -->

با `npm` یا `yarn` هم می‌شود؛ فقط در دستورهای زیر نام پکیج‌منیجر خودتان را بگذارید.

## ۲. نصب `@bonyad/ui` و Tailwind CSS v4

`@bonyad/ui`، کتابخانهٔ آیکونش (`@tabler/icons-react`)، ‏`tailwind-variants` برای ترکیب کلاس‌ها و ساخت حالت‌ها در کد خودتان، و پلاگین Vite برای Tailwind v4 را نصب کنید:

<!-- code 2 -->

اگر با دستیار هوش مصنوعی کد می‌زنید، `@bonyad/ui-mcp` را هم به تنظیمات MCP آن اضافه کنید:

<!-- code 3 -->

## ۳. فعال کردن پلاگین Tailwind در Vite

در `vite.config.ts`، ‏`tailwindcss()` را کنار `react()` بگذارید:

<!-- code 4 -->

## ۴. وارد کردن استایل

محتوای `src/index.css` را با همین یک import عوض کنید:

<!-- code 5 -->

مطمئن شوید `src/main.tsx` فایل `./index.css` را import می‌کند.

`@bonyad/ui/styles.css` تنها استایلی است که اپ لازم دارد و این‌ها را در خودش دارد:

- `@import "tailwindcss"`، ‏`tw-animate-css` و ابزارهای Tailwind خود shadcn
- `@source '../'` تا Tailwind کامپوننت‌های `@bonyad/ui` را داخل `node_modules` خودش پیدا کند
- توکن‌های OKLCH تم روشن و تیره، گردی گوشه‌ها، سایه‌ها و توکن‌های حرکت
- فونت متغیر `YekanBakh` (‏`100` تا `900`)
- ریزه‌کاری سطح‌ها و نشانگر ماوس برای کنترل‌های تعاملی

`@import "tailwindcss";` یا دستور `@source` برای `@bonyad/ui` را **اضافه نکنید**؛ خروجی Tailwind دو بار تولید می‌شود و ترتیب cascade به هم می‌ریزد.

## ۵. زبان سند، جهت و پرووایدرهای ریشه

بنیاد با هر زبانی کار می‌کند، راست‌به‌چپ یا چپ‌به‌راست. جهت خواندن (`<html dir>` و `DirectionProvider`) و زبان (`<html lang>` و `LocaleProvider`) جدا از هم تنظیم می‌شوند. بدون پرووایدر، کامپوننت‌ها انگلیسی (`en-US`) و چپ‌به‌راست‌اند.

`index.html` را تغییر دهید:

<!-- code 6 -->

برای اپ فارسی و راست‌به‌چپ به‌جای آن `<html lang="fa" dir="rtl">` بنویسید.

بعد در `src/main.tsx` اپ را داخل [`DirectionProvider`](/docs/ui/direction)، ‏`LocaleProvider`، ‏[`TooltipProvider`](/docs/ui/tooltip) و [`Toaster`](/docs/ui/sonner) بگذارید:

<!-- code 7 -->

`DirectionProvider` جهت خواندن Base UI را تعیین می‌کند و کامپوننت‌های وابسته به جهت مثل [`Calendar`](/docs/ui/calendar)، ‏[`Carousel`](/docs/ui/carousel)، ‏[`Sidebar`](/docs/ui/sidebar)، ‏[`Sheet`](/docs/ui/sheet) و [`Toaster`](/docs/ui/sonner) را هماهنگ نگه می‌دارد. `LocaleProvider` جدا از آن، متن‌های آمادهٔ کامپوننت‌ها، رقم‌ها، تقویم و واحد پول را تعیین می‌کند. برای فارسی، آلمانی و زبان‌های دیگر [زبان و جهت](/docs/persian) را ببینید.

> اگر با `@bonyad/ravand` پنل ادمین می‌سازید، `RavandProvider` خودش `DirectionProvider`، ‏`LocaleProvider`، ‏`TooltipProvider` و `Toaster` را می‌گذارد. [ساخت پنل ادمین](/docs/panel) را ببینید.

## ۶. ساخت اولین فرم

محتوای `src/App.tsx` را با مثال زیر عوض کنید. این مثال نشان می‌دهد:

- تغییر زبان، جهت (با `localeDirection`) و حالت روشن و تیره، هماهنگ با `<html>`، ‏`DirectionProvider` و `LocaleProvider`
- فیلدهای دسترس‌پذیر فرم با [`Field`](/docs/ui/field)، ‏`FieldLabel`، ‏`FieldDescription` و `FieldError`
- فیلد ایمیل چپ‌به‌راست داخل صفحهٔ راست‌به‌چپ (`dir="ltr"`)
- [`MoneyInput`](/docs/ui/money-input) هماهنگ با زبان: رقم فارسی، عربی و لاتین می‌گیرد و `number | null` می‌دهد
- [`DatePicker`](/docs/ui/date-picker) هماهنگ با زبان: در `en-US` میلادی و در `fa-IR` جلالی، با خروجی همیشگی ISO به شکل `"yyyy-MM-dd"`
- کلاس‌های منطقی Tailwind (`ms-auto`، ‏`text-start`) و توکن‌های معنایی تم

<!-- code 8 -->

`pnpm dev` را اجرا و آدرس سرور محلی را باز کنید. در فیلد مبلغ رقم فارسی (`۲۵۰۰۰۰۰`) بنویسید، با صفحه‌کلید یک تاریخ جلالی انتخاب کنید و بین دو جهت و دو حالت روشن و تیره جابه‌جا شوید.

## قراردادهای اصلی

اگر shadcn/ui را می‌شناسید، تقریباً همه چیز همان است. این پنج قرارداد را به خاطر بسپارید:

### ۱. هر کامپوننت از مسیر خودش

`@bonyad/ui` ورودی کلی ندارد. هر کامپوننت را از مسیر خودش import کنید:

<!-- code 9 -->

| shadcn/ui                           | `@bonyad/ui`                  |
| ----------------------------------- | ----------------------------- |
| `@/components/ui/<name>`            | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                | `@bonyad/ui/hooks/use-mobile` |
| `cn` از `@/lib/utils`               | `cn` از `tailwind-variants`   |
| `cva` از `class-variance-authority` | `tv` از `tailwind-variants`   |

### ۲. پراپ `render` به‌جای `asChild`

`@bonyad/ui` روی Base UI ساخته شده، نه Radix UI، و پراپ `asChild` ندارد. برای ترکیب کردن دکمه‌ها و عنصرهای دیگر از `render` استفاده کنید:

<!-- code 10 -->

هر وقت `render` جای [`Button`](/docs/ui/button) را با عنصری غیر از دکمه (`a`، ‏`span` یا `Link` روتر) عوض می‌کند، `nativeButton={false}` بدهید تا رفتار صفحه‌کلید و ARIA در Base UI درست بماند.

### ۳. آیکون‌های Tabler با `data-icon`

از `@tabler/icons-react` استفاده کنید. داخل دکمه و Badge، آیکون ابتدا یا انتها را با `data-icon="inline-start"` یا `data-icon="inline-end"` مشخص کنید تا فاصله در هر دو جهت خودش تنظیم شود:

<!-- code 11 -->

### ۴. فقط کلاس‌های منطقی CSS

به‌جای کلاس‌های فیزیکی مثل `ml-`، ‏`right-` و `text-left`، کلاس‌های `ms-`، ‏`me-`، ‏`ps-`، ‏`pe-`، ‏`start-`، ‏`end-`، ‏`border-s`، ‏`rounded-e-*` و `text-start` بنویسید. فهرست کامل در [استایل و تم](/docs/styling) است.

### ۵. تغییر یک کامپوننت در اپ خودتان

فایل‌های داخل `node_modules/@bonyad/ui` را هیچ‌وقت دستی تغییر ندهید. اگر یک اپ به ساختار متفاوتی برای یک کامپوننت نیاز دارد، آن را با CLI خود shadcn و تنظیمات آمادهٔ بنیاد (`@bonyad/ui/configs/components.json`، با استایل `base-vega`، ‏`rtl: true` و آیکون‌های `tabler`) به پروژه کپی کنید:

<!-- code 12 -->

بعد همان نسخهٔ محلی را تغییر دهید و بقیهٔ کامپوننت‌ها را مثل قبل از `@bonyad/ui/<name>` بگیرید.

## اشتباه‌های رایج

- **import مستقیم از `@bonyad/ui`:** این پکیج ورودی ریشه ندارد. همیشه `@bonyad/ui/<name>` بنویسید (مثلاً `@bonyad/ui/button`).
- **دو بار import کردن `tailwindcss`:** `@bonyad/ui/styles.css` خودش `@import "tailwindcss"` دارد. import تکراری را حذف کنید تا ترتیب کلاس‌ها و تغییرهای تم خراب نشود.
- **ناهماهنگی `dir` و `DirectionProvider`، یا نبودن `LocaleProvider`:** پیش‌فرض پراپ `direction` مقدار `"ltr"` است و فقط چیدمان و کلیدهای جهت‌نما را کنترل می‌کند. اگر `<html dir="rtl">` باشد ولی `<DirectionProvider direction="rtl">` نباشد، منوها، Sheet، ‏Sidebar و تقویم از سمت اشتباه باز می‌شوند. برای فارسی شدن متن‌های آماده، رقم‌ها، واحد پول و تقویم، `LocaleProvider` را هم کنارش بگذارید.
- **استفاده از `asChild`:** ‏Base UI آن را نادیده می‌گیرد یا خطا می‌دهد. `render={<... />}` بنویسید.
- **استفاده از `lucide-react`، ‏`cva`، ‏`clsx` یا `tailwind-merge`:** فقط از `@tabler/icons-react` و `cn` / `tv` از `tailwind-variants` استفاده کنید.
- **رنگ hex یا رنگ خام پالت (`text-emerald-600`):** وضعیت را با `color` در [`Badge`](/docs/ui/badge) نشان دهید (`success`، ‏`warning`، ‏`info`، ‏`destructive`) و برای بقیه از توکن‌های معنایی مثل `bg-card` و `text-muted-foreground` استفاده کنید.

## قدم‌های بعدی

- توکن‌ها، فونت‌ها، حالت تیره و کلاس‌های منطقی را در [استایل و تم](/docs/styling) بخوانید.
- تنظیم زبان، ورودی‌های تاریخ و عدد و مبلغ، و ابزارهای فارسی را در [زبان و جهت](/docs/persian) ببینید.
- روش‌های WCAG 2.2 AA و رفتار صفحه‌کلید را در [دسترس‌پذیری](/docs/accessibility) مرور کنید.
- پنل ادمین کامل می‌سازید؟ به [ساخت پنل ادمین](/docs/panel) بروید.
- مرجع کامپوننت‌ها را از [Button](/docs/ui/button)، ‏[Field](/docs/ui/field) و [Date Picker](/docs/ui/date-picker) شروع کنید.
