# ساخت پنل ادمین با روند

`@bonyad/ravand` برای ساخت پنل ادمین، `@bonyad/ui` را کامل می‌کند. ‏TanStack Router، ‏TanStack Query، ‏TanStack Table و TanStack Form را به `@bonyad/ui` وصل می‌کند: تابع‌های خود TanStack را با تنظیم آماده می‌دهد و قاب پنل، گارد ورود، فهرست‌های وابسته به URL، فیلدهای فرم و دیالوگ‌های قابل فراخوانی را اضافه می‌کند، بدون اینکه API‏ TanStack را پنهان کند. **`@bonyad/ui` کنار `@bonyad/ravand` لازم است.**

هر بخش را از مسیر خودش import کنید؛ ورودی ریشه ندارد:

| مسیر                     | کاربرد                                                                                  | مرجع                                 |
| ------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------ |
| `@bonyad/ravand/app`     | `RavandProvider`، ‏`createQueryClient`، ‏`ErrorsAdapter`                                  | [مرجع App](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | `staticData` تایپ‌دار، `guard()`، ‏`useCan`، ‏`useMenu`، ‏`useBreadcrumbs` و صفحه‌های پیش‌فرض | [مرجع Router](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`، ‏`MainLayoutError`، ‏`PageLayout`، ‏`TabLayout`                              | [مرجع Layouts](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`، ‏`tableSearch`، ‏`useTableSearch`، بخش‌ها و سلول‌های جدول                    | [مرجع Table](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`، ‏`Form`، ‏`FormActions`، ‏`useLeaveGuard` و ورودی‌های `field.*`               | [مرجع Form](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`، ‏`showModal`، ‏`FormDialog`، ‏`ConfirmButton`، ‏`showConfirm`                | [مرجع Dialog](/docs/ravand/dialog)   |

## نصب و تنظیم

اگر هنوز `@bonyad/ui` را راه نینداخته‌اید، از [ساخت اولین صفحه](/docs/start) شروع کنید. بعد `@bonyad/ravand` را (همراه `@bonyad/ui` و وابستگی‌های TanStack) و `@bonyad/ravand-mcp` را برای CLI‏ `ravand` (‏`ravand add`، ‏`ravand check`) نصب کنید:

<!-- code 1 -->

اگر با دستیار هوش مصنوعی کد می‌زنید (Claude Code، ‏Cursor، ‏Codex و…)، **هر دو** سرور MCP را به تنظیماتش اضافه کنید. پنل هم از `@bonyad/ui` و هم از `@bonyad/ravand` استفاده می‌کند و `@bonyad/ravand-mcp` کامپوننت‌های UI را ندارد (برای `.mcp.json`، [ایجنت‌ها، سرورهای MCP، ‏CLI و Sketch](/docs/agents) را ببینید):

<!-- code 2 -->

هر دو استایل را یک بار در CSS ورودی اپ (مثلاً `src/styles/index.css`) import کنید. `@bonyad/ui/styles.css` خودش Tailwind را دارد، پس `@import "tailwindcss"` را دوباره ننویسید.

<!-- code 3 -->

پلاگین Vite برای TanStack Router را با `routeToken: '__layout'` تنظیم کنید تا فایل لایهٔ هر پوشه `__layout.tsx` باشد:

<!-- code 4 -->

## آداپتور خطا و Query client

خواندن خطای بک‌اند را در یک فایل بگذارید (`src/modules/Panel/errors.ts`) تا فرم‌ها، جدول‌ها، دیالوگ‌های تأیید و پیام‌ها همه از یک نگاشت استفاده کنند:

<!-- code 5 -->

آداپتور را به `createQueryClient({ errors })` بدهید. خروجی یک `QueryClient` معمولی TanStack با پیش‌فرض‌های پنل است:

- کوئری‌ها با برگشتن به پنجره دوباره گرفته نمی‌شوند، خطای 4xx را تکرار نمی‌کنند (با `errors.toStatus`) و خطاهای دیگر را حداکثر دو بار تکرار می‌کنند.
- میوتیشن‌ها هیچ‌وقت تکرار نمی‌شوند.
- میوتیشن موفق، `meta.successMessage` (پیام Sonner) و `meta.invalidates` (باطل کردن کلیدها و صبر برای هر کدام) را می‌خواند.
- میوتیشن ناموفق یک پیام خطا نشان می‌دهد، مگر `meta.errorMessage === false` باشد، `errors.toFieldErrors(error)` خطای فیلد بدهد، یا خطا با `markErrorHandled(error)` رسیدگی‌شده علامت خورده باشد (`Form` و `ConfirmButton` روند خودشان این کار را می‌کنند).

<!-- code 6 -->

برای عوض کردن هر گزینهٔ `QueryClientConfig`، ‏`config` را به `createQueryClient({ errors, config })` بدهید.

## ورود و دسترسی‌های تایپ‌دار

روند هیچ توکن یا وضعیت کاربری نگه نمی‌دارد. دسترسی‌ها را یک بار با module augmentation روی `@bonyad/ravand/router` تعریف کنید تا غلط تایپی در `staticData.permission` یا `useCan()` خطای TypeScript بدهد، و یک شیء `RavandAuth` بسازید:

<!-- code 7 -->

گارد روت فقط جابه‌جایی در کلاینت را کنترل می‌کند. دسترسی‌ها را همیشه روی بک‌اند هم اعمال کنید.

## روتر و پرووایدر ریشه

Query client و روتر را در `src/router.ts` بسازید، `{ queryClient, auth }` را به‌عنوان کانتکست روتر بدهید و صفحه‌های پیش‌فرض `PendingPage`، ‏`ErrorPage` و `NotFoundPage` روند را ثبت کنید:

<!-- code 8 -->

در `src/main.tsx` زبان Zod را تنظیم کنید (برای پیام‌های فارسی `z.config(z.locales.fa())`) و `QueryClientProvider` را دور `RouterProvider` بگذارید:

<!-- code 9 -->

`RavandProvider` را در `src/routes/__root.tsx`، داخل روتر بگذارید. این‌طوری مودال‌هایی که با `showModal` باز می‌شوند می‌توانند از `Link`، ‏`useNavigate` و هوک‌های دیگر روتر استفاده کنند.

<!-- code 10 -->

`RavandProvider` همهٔ این‌ها را یک‌جا می‌گذارد: `DirectionProvider`، ‏`LocaleProvider`، ‏`ThemeProvider`، ‏`HotkeysProvider`، ‏`ErrorsContext`، ‏`ModalProvider` و `Toaster` از Sonner؛ آن‌ها را جداگانه نگذارید. پیش‌فرضش `locale="en-US"` و `dir={localeDirection(locale)}` (یعنی `"ltr"`) است. برای پنل فارسی `<html lang="fa" dir="rtl">` و `locale="fa-IR"` بدهید. برای زبان‌های دیگر (مثلاً آلمانی) `locale="de-DE"`، ‏`currency="EUR"`، ‏`strings` (متن‌های روند) و `uiStrings` (متن‌های `@bonyad/ui`) را بدهید؛ کلیدهای نداده انگلیسی می‌مانند. [زبان و جهت](/docs/persian) را ببینید.

## لایهٔ محافظت‌شده و گارد

`guard()` را یک بار روی روت محافظت‌شدهٔ بدون مسیر، `src/routes/(app)/__layout.tsx`، بگذارید:

<!-- code 11 -->

با پراپ اختیاری `bottomNavigation` روی `MainLayout` و `MainLayoutError`، زیر `md` یک نوار پایین متحرک برای موبایل نمایش داده می‌شود (`variant: 'floating' | 'docked'`، ‏`maxItems`، ‏`showMore`، ‏`labelVisibility`) که ناحیهٔ امن iOS را هم رعایت می‌کند (`viewport-fit=cover`). آیتم‌های اضافه به دکمهٔ «بیشتر» می‌روند که منوی موبایل را باز می‌کند، و هر روت با `staticData.menu.bottom` می‌تواند در این نوار باشد یا نباشد.

در هر جابه‌جایی زیر `/(app)`:

1. اگر `auth.isAuthenticated()` مقدار `false` بدهد، `guard()` به `${auth.loginPath}?redirect=<encoded current href>` می‌فرستد.
2. `staticData.permission` همهٔ روت‌های منطبق را بررسی می‌کند. اگر یکی در `auth.can(permission)` رد شود، `AccessDeniedError` می‌دهد.
3. `MainLayoutError`، ‏`ErrorPage` را داخل `MainLayout` نشان می‌دهد؛ پس در صفحهٔ «دسترسی ندارید» منو سر جایش است و کاربر می‌تواند جای دیگری برود.

`auth.isAuthenticated()` فوری جواب می‌دهد. اگر نشست کاربر فقط بعد از یک درخواست برگردد (توکنی که در حافظه است یا کوکی تمدید)، کاربر واردشده بعد از رفرش صفحه خارج‌شده حساب می‌شود. `ready` را بدهید تا `guard()` اول منتظر آن بماند. هر بار همان promise را برگردانید، چون `guard()` پیش از هر جابه‌جایی آن را صدا می‌زند. وقتی کسی وارد نشده، `refreshSession` باید عادی تمام شود و فقط وقتی خود درخواست شکست می‌خورد خطا بدهد؛ در آن صورت روت صفحهٔ خطا را نشان می‌دهد.

<!-- code 12 -->

داخل صفحه‌ها بررسی دسترسی روت را تکرار نکنید. `useCan()` فقط برای بخش‌های شرطی مثل دکمه‌ها و ستون‌هاست:

<!-- code 13 -->

فایل‌های کامل اپ دمو در [نمونهٔ راه‌اندازی](/docs/recipes/setup) و [نمونهٔ مسیر بدون دسترسی](/docs/recipes/denied) است.

## متادیتای روت و لایه‌ها

`@bonyad/ravand/router` هفت فیلد به `StaticDataRouteOption` در TanStack Router اضافه می‌کند:

| فیلد                                                                                      | کجا استفاده می‌شود                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title?: string`                                                                          | برچسب منو و تب، مسیر راهنما (`useBreadcrumbs`)، عنوان `PageLayout` و `document.title`                                                                                                                                                  |
| `description?: string`                                                                    | توضیح زیر عنوان در `PageLayout` و `TabLayout` وقتی پراپ `description` داده نشود                                                                                                                                                        |
| `icon?: RouteIcon`                                                                        | آیکون Tabler که `MainLayout` با `useMenu()` نشان می‌دهد                                                                                                                                                                                 |
| `permission?: Permission \| readonly Permission[]`                                        | `guard()` اعمالش می‌کند؛ روتی که کاربر دسترسی‌اش را ندارد در `useMenu()` و `TabLayout` دیده نمی‌شود                                                                                                                                       |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | روت بدون پارامتر را به ترتیب صعودی به منو اضافه می‌کند؛ `bottom` آن را در نوار پایین موبایل (`bottomNavigation`) می‌آورد یا حذف می‌کند و `shortTitle` برچسب کوتاه‌ترش است؛ `badge` یک کامپوننت، مثل تعداد موارد باز، کنار عنوان نشان می‌دهد |
| `tab?: { order?: number; badge?: ComponentType }`                                         | روت فرزند را به‌صورت تب لینک‌دار در `TabLayout` والد می‌آورد                                                                                                                                                                              |
| `hotkey?: Hotkey`                                                                         | میان‌بر صفحه‌کلید (مثلاً `['G', 'O']`) که `MainLayout` (`useRouteHotkeys`) برای باز کردن روت ثبت می‌کند؛ در `?` و `CommandPalette` هم می‌آید                                                                                                 |

### لایهٔ بخش (`__layout.tsx`)

`__layout.tsx` هر پوشه، عنوان مشترک مسیر راهنما و دسترسی همهٔ روت‌های فرزند را تعیین می‌کند:

<!-- code 14 -->

روت‌های تودرتو را در پوشه و با `__layout.tsx` نگه دارید، نه فایل تخت نقطه‌دار مثل `orders.new.tsx` بدون لایهٔ `orders.tsx`؛ آن حالت به یک باگ در مولد پلاگین TanStack Router می‌خورد.

### MainLayout

`MainLayout`، ‏`Sidebar` خود shadcn را با `useMenu()` پر می‌کند (در موبایل یک `Sheet`) و یک هدر `SidebarInset` با `SidebarTrigger` دارد. `brand` برای بالای منو و `toolbar` برای کنترل‌های نوار بالا مثل منوی کاربر یا دکمهٔ پالت دستورهاست.

### PageLayout

`PageLayout` فقط قاب صفحه است: وقتی روت تودرتو باشد مسیر راهنمای `Breadcrumb` از `useBreadcrumbs()` (عنوان‌های یکسان پشت سر هم از لایه و روت index یکی می‌شوند)، `<h1>` صفحه، `description`، ‏`actions` و `children`. ‏`document.title` را هم به‌روز می‌کند. لینک‌های مسیر راهنما به فهرستی که `useRememberList('orders', search)` را صدا می‌زند، آن را با آخرین فیلتر، مرتب‌سازی و صفحه‌اش باز می‌کنند.

<!-- code 15 -->

برای گفتگو، نقشه یا برد، `fill` صفحه را درست هم‌قد صفحهٔ نمایش می‌کند. بخشی که اسکرول می‌شود `min-h-0 flex-1 overflow-y-auto` می‌گیرد:

<!-- code 16 -->

### TabLayout

`TabLayout` را کامپوننت روت والدی بگذارید که فرزندانش `staticData.tab` دارند. هر تب یک `<Link>` واقعی است؛ پس URL دارد و دکمهٔ بازگشت مرورگر کار می‌کند. تبی که `permission` آن در `useCan()` رد شود پنهان می‌شود و `guard()` هم ورود مستقیم با URL را می‌بندد.

<!-- code 17 -->

<!-- code 18 -->

روت‌های فرزند `staticData.tab` را تعریف می‌کنند و فقط محتوای تب را نشان می‌دهند (بدون `PageLayout` دیگر):

<!-- code 19 -->

نمای جزئیات کامل در [نمونهٔ تب‌ها](/docs/recipes/tabs) است.

## ساختار پیشنهادی پروژه

در پنل‌های روند، فایل‌های روت کوچک‌اند و منطق هر فیچر در پوشه‌های تودرتوی `src/modules/<Feature>/` است:

<!-- code 20 -->

قراردادهای اصلی که [`ravand check`](/docs/agents) بررسی می‌کند:

- فایل روت فقط `Route` را export می‌کند؛ نه هوک، نه کامپوننت، نه تابع گرفتن داده.
- صفحه‌ها پارامتر و search را با `getRouteApi(...)` می‌خوانند و فایل روت را import نمی‌کنند.
- صفحهٔ اصلی هر فیچر در `modules/<Feature>/Page.tsx` است (با export‏ `<Feature>Page`) و صفحه‌های فرزند در زیرماژول‌های PascalCase یعنی `modules/<Feature>/modules/<Sub>/Page.tsx` (با export‏ `<Feature><Sub>Page`؛ مفرد هم مجاز است).
- هر کامپوننت در `components/<Name>/<Name>.tsx` با یک `index.ts` است (به‌جز `components/ui` کپی‌شده).
- فقط `modules/<Feature>/api.ts` (یا `api.ts` زیرماژول) و `modules/API/` کلاینت HTTP یا `fetch` را صدا می‌زنند.
- import بین ماژول‌ها (و `@/components`، ‏`@/hooks`، ‏`@/utils` مشترک) با `@/...` و داخل یک ماژول با مسیر نسبی است.

## قدم‌های بعدی

- جدول و صفحه‌بندی وابسته به URL: [فهرست‌ها و جدول‌ها](/docs/lists).
- فرم، اعتبارسنجی و دیالوگ قابل استفادهٔ دوباره: [فرم‌ها و دیالوگ‌ها](/docs/forms).
- ساخت اسکلت فیچر و بررسی خودکار قراردادها: [سرورهای MCP، ‏CLI و Sketch](/docs/agents).
