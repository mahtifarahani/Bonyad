# ایجنت‌ها، سرورهای MCP، ‏CLI و Sketch

بنیاد مستندات، نمونه‌ها، ساخت اسکلت و بررسی‌هایش را از همان خط تولیدی که مرجع را می‌سازد، مستقیم به دستیارهای کدنویسی می‌دهد. همه چیز با کد `@bonyad/ui`، ‏`@bonyad/ravand` و `apps/demo` هماهنگ می‌ماند.

## وصل کردن سرورهای MCP

بنیاد دو سرور فقط‌خواندنی [Model Context Protocol](https://modelcontextprotocol.io) دارد. هر کدام پکیج خودش را پوشش می‌دهد و اپ شما هیچ‌کدام را import نمی‌کند:

- **`@bonyad/ui-mcp`**: ‏`@bonyad/ui` را به دستیار هوش مصنوعی یاد می‌دهد (جستجوی کامپوننت به فارسی یا انگلیسی، مثال‌ها، راهنمای `locale` و `persian` و `theme`) و کارش را بررسی می‌کند (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`**: ‏`@bonyad/ravand` را با نمونه‌های تست‌شده و امضاهای TSDoc یاد می‌دهد و CLI‏ `ravand` را هم دارد (`ravand add`، ‏`ravand check`) که با هوش مصنوعی یا بدون آن به کار می‌آید.

نصب پکیج MCP تا وقتی به تنظیمات دستیارتان اضافه نشود کاری نمی‌کند. اپ شما بدون سرور MCP هم اجرا می‌شود، و سرور MCP جای `@bonyad/ui` یا `@bonyad/ravand` را نمی‌گیرد.

- **سایت یا اپ** (‏`@bonyad/ui`): ‏`@bonyad/ui-mcp` را تنظیم کنید.
- **پنل ادمین** (‏`@bonyad/ui` و `@bonyad/ravand`): **هر دو** سرور `@bonyad/ui-mcp` و `@bonyad/ravand-mcp` را تنظیم کنید (`@bonyad/ravand-mcp` کامپوننت‌های UI را ندارد).

برای Claude Code:

<!-- code 1 -->

برای Cursor، ‏Windsurf، ‏Codex یا `.mcp.json` (هر دو سرور):

<!-- code 2 -->

اگر آن‌ها را به‌صورت dev dependency نصب می‌کنید (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`)، دستورهای `bonyad-ui-mcp` و `bonyad-ravand-mcp` را مستقیم اجرا کنید. داخل خود مخزن بنیاد، `.mcp.json` بعد از `pnpm build` فایل‌های بیلدشده را اجرا می‌کند (`packages/ui-mcp/dist/index.js` و `packages/ravand-mcp/dist/index.js`).

### انتقال با Streamable HTTP

هر دو پکیج برای محیط‌های میزبانی‌شده یا مشترک، سرور Streamable HTTP بدون حالت هم دارند:

| پکیج                 | دستور                    | پورت پیش‌فرض | آدرس و بررسی سلامت              |
| -------------------- | ------------------------ | ----------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939` | `MCP_PATH=/mcp`، ‏`GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940` | `MCP_PATH=/mcp`، ‏`GET /health` |

بدنهٔ POST حداکثر ۱ مبی‌بایت است (برای بزرگ‌تر 413 و برای JSON نامعتبر 400). هیچ‌کدام احراز هویت ندارند؛ اگر بیرون از localhost در دسترس می‌گذارید، TLS و احراز هویت را جلویشان بگذارید.

## ابزارهای `@bonyad/ui-mcp`

| ابزار                | چه می‌کند                                                                                                                                                                                                                                                                                           | ورودی‌های اصلی                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `ui_list_components` | کامپوننت‌ها را به تفکیک دسته نشان می‌دهد (shadcn خام یا افزودهٔ بنیاد)، به‌علاوهٔ ابزارهای `locale`، ‏`persian` و `theme`                                                                                                                                                                                 | `kind` (‏`shadcn` \| `addition`)، ‏`category`، ‏`includeRules`                            |
| `ui_find_component`  | برای توضیح فارسی یا انگلیسی، کامپوننت و ابزار مناسب پیدا می‌کند (با یکسان‌سازی، ریشه‌یابی و جستجوی تقریبی)                                                                                                                                                                                            | `need` یا `needs[]` (۱ تا ۱۰)، ‏`limit`                                                 |
| `ui_get_component`   | مسیر import، ‏exportها، حالت‌های `tv`، بخش‌های `data-slot`، پراپ‌ها و مثال‌ها را می‌دهد؛ `locale`، ‏`persian`، نام ابزارها (مثل `formatMoney`) و `theme` را هم می‌شناسد                                                                                                                                    | `name` یا `names[]` (۱ تا ۱۰)، ‏`detail` (‏`compact` \| `examples` \| `full`)، ‏`example` |
| `ui_doctor`          | پوشهٔ اپ را بررسی می‌کند: وابستگی‌ها، استایل، `<html dir>` و `<html lang>`، هماهنگی `DirectionProvider`/`LocaleProvider`/`RavandProvider`، مسیر importها، `render` به‌جای `asChild`، آیکون‌های Tabler، ‏`tailwind-variants`، کلاس‌های منطقی، توکن‌های تم، دکمه‌های فقط‌آیکون بدون نام و فایل‌های کپی‌شدهٔ shadcn | `appDir` (مسیر کامل)، ‏`files[]` اختیاری                                                |

## ابزارهای `@bonyad/ravand-mcp`

| ابزار                   | چه می‌کند                                                                                                                                                                                                                                                                                                     | ورودی‌های اصلی                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | در نمونه‌ها، exportها، فیلدهای فرم و `staticData` روت به فارسی یا انگلیسی جستجو می‌کند و ابزار بعدی را پیشنهاد می‌دهد                                                                                                                                                                                           | `query`، ‏`limit` (پیش‌فرض `8`)                                                                                                                                                                   |
| `ravand_list_recipes`   | همهٔ ۱۷ نمونهٔ تست‌شدهٔ دمو را با خلاصه و تعداد فایل نشان می‌دهد                                                                                                                                                                                                                                                   | `includeRules`                                                                                                                                                                                  |
| `ravand_get_recipe`     | فایل‌های واقعی دمو و نکته‌های هر یک از ۱۷ نمونه را می‌دهد (`setup`، ‏`offset-list`، ‏`bulk-and-row-actions`، ‏`cursor-list`، ‏`form`، ‏`stepped-form`، ‏`tabs`، ‏`dashboard-page`، ‏`record-page`، ‏`work-queue`، ‏`denied`، ‏`keyboard-shortcuts`، ‏`csv-export`، ‏`real-api`، ‏`saved-views`، ‏`record-history`، ‏`mock-api`) | `slug`، فیلتر اختیاری مسیر با `files[]`                                                                                                                                                         |
| `ravand_get_page_ideas` | ایده‌های چیدمان از پنل‌های واقعی (داشبورد، گزارش، فهرست، جزئیات، صف کار، برد، تنظیمات، موبایل)؛ پیشنهادند، نه قالب                                                                                                                                                                                             | `page` (بدون آن، پرسش‌های شروع و انواع صفحه را می‌دهد)                                                                                                                                            |
| `ravand_get_api`        | امضا و مثال TSDoc، فهرست کوتاه یک ماژول (`table`، ‏`form` و…)، ‏`fields` / `field.<Name>` یا `staticData` را می‌دهد                                                                                                                                                                                             | `name` یا `names[]` (۱ تا ۱۰)، ‏`includeTypes`                                                                                                                                                   |
| `ravand_scaffold`       | فایل‌های ماژول فیچر و قدم‌های بعدی را می‌سازد، بدون نوشتن روی دیسک                                                                                                                                                                                                                                              | `feature`، ‏`kinds[]` (‏`list`، ‏`form`، ‏`dialog`، ‏`tabs`)، ‏`title`، ‏`itemTitle`، ‏`layout`، ‏`client`، ‏`locale` (هر کد BCP 47 مثل `fa-IR`، ‏`en-US`، ‏`de-DE`، ‏`ar-EG`)، ‏`routing` (‏`file` \| `code`) |
| `ravand_check`          | قاعده‌های ساختار روند را روی اپ یا مسیرهای انتخابی زیر `src/` اجرا می‌کند                                                                                                                                                                                                                                      | `appDir` (مسیر کامل)، ‏`files[]` اختیاری                                                                                                                                                         |

همهٔ ابزارهای هر دو سرور فقط‌خواندنی‌اند (`readOnlyHint: true`) و هر دو سرور `instructions` آماده دارند تا ایجنت بداند هر ابزار را کی صدا بزند.

## CLI‏ `ravand`

`@bonyad/ravand-mcp` برای آدم‌ها و CI هم CLI‏ `ravand` را دارد، با همان کد ساخت اسکلت و بررسی که ابزارهای MCP استفاده می‌کنند:

<!-- code 3 -->

### گزینه‌های `ravand add`

`ravand add <list|form|dialog|tabs>... <Feature>` به‌طور پیش‌فرض زیر `src/` می‌نویسد، بدون `--force` فایل موجود را بازنویسی نمی‌کند و کارهای باقی‌مانده را چاپ می‌کند (مثل جایگزین کردن نوع‌های موقت).

فیچر زبان، نوع روت و لایوت را از پنل می‌گیرد. تا وقتی پنل همان فایل‌هایی را دارد که `ravand add panel` نوشته، دستور دسترسی‌ها را هم ثبت و فعال می‌کند (`modules/Panel/auth.ts`)، روت کدی را به `router.ts` اضافه می‌کند، دادهٔ نمونه می‌نویسد (`mocks/handlers/`) و می‌گوید چه چیزی را تغییر داده است. اگر شکل فایل را عوض کرده باشید، به‌جای آن خط‌های لازم را چاپ می‌کند:

| گزینه                    | پیش‌فرض                                                           | کاربرد                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | نام فیچر                                                         | عنوان فهرست، منو و بخش                                                                                                                        |
| `--item-title <text>`    | مفرد نام فیچر                                                    | عنوان مفرد برای صفحهٔ ساخت، ویرایش و جزئیات                                                                                                    |
| `--layout <id>`          | مال پنل، وگرنه `(app)`                                           | پوشهٔ روت محافظت‌شده یا شناسهٔ روت والد                                                                                                          |
| `--client <import>`      | `@/modules/API/client`                                           | ماژول کلاینت HTTP که `request` و `toSearchParams` را export می‌کند                                                                              |
| `--locale <bcp47>`       | `en-US` (یا اگر `--title`/`--item-title` حرف فارسی دارد `fa-IR`) | زبان BCP 47 (‏`fa-IR`، ‏`en-US`، ‏`de-DE`، ‏`ar-EG`؛ شکل کوتاه `fa`/`en` هم کار می‌کند). ‏`fa*` برچسب فارسی می‌نویسد و بقیه برچسب انگلیسی برای ترجمه |
| `--routing <file\|code>` | مال پنل، وگرنه `file`                                            | روت فایلی زیر `src/routes/`، یا `modules/<Feature>/routes.tsx` برای روت کدی. فقط برای پنل تازه یا تغییر پیش‌فرض لازم است                        |
| `--dir <path>`           | `src`                                                            | پوشهٔ مقصد                                                                                                                                     |
| `--dry-run`              | `false`                                                          | فقط فایل‌ها را چاپ می‌کند                                                                                                                       |
| `--force`                | `false`                                                          | فایل‌های موجود را بازنویسی می‌کند                                                                                                               |

اگر روتر کدی را خودتان نوشته‌اید، در `createRouter` مقدار `trailingSlash: 'preserve'` بگذارید تا نوع لینک تب اول درست باشد. پنل ساخته‌شده آن را دارد.

### قاعده‌های `ravand check`

`ravand check [dir]` از `mocks/`، ‏`test/`، فایل‌های تست و استوری و `*.gen.ts` می‌گذرد و این قاعده‌ها را اعمال می‌کند:

| قاعده                  | چه می‌خواهد                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath`      | فقط از `@bonyad/ravand/{app,router,table,form,layouts,dialog}` و `@bonyad/ui/<name>` ‏import شود                                 |
| `module-import`        | import بین ماژول‌ها، از پوشه‌های مشترک (`@/components`، ‏`@/hooks`، ‏`@/utils`) و از روت به ماژول با `@/...` باشد و داخل ماژول نسبی |
| `module-folder`        | هر فیچر و زیرماژول زیر `modules/` پوشه‌ای PascalCase باشد (`modules/<Feature>/modules/<Sub>/`)                                   |
| `route-file`           | فایل روت فقط `Route` را export کند (نه هوک، کامپوننت یا تابع کمکی)                                                              |
| `page-name`            | صفحهٔ اصلی `modules/<Feature>/Page.tsx` (‏`<Feature>Page`) و صفحه‌های فرزند در `modules/<Feature>/modules/<Sub>/Page.tsx` باشند    |
| `component-file`       | هر کامپوننت در `components/<Name>/<Name>.tsx` با `index.ts` باشد (به‌جز `components/ui` کپی‌شده)                                  |
| `http-client`          | فقط `modules/<Feature>/api.ts` (یا `api.ts` زیرماژول) و `modules/API/` کلاینت HTTP یا `fetch` را صدا بزنند                       |
| `icons`                | از `lucide-react` استفاده نشود (به‌جایش `@tabler/icons-react`)                                                                   |
| `class-utils`          | بیرون از `components/ui` کپی‌شده، `cva`، ‏`clsx`، ‏`tailwind-merge` یا `@/lib/utils` نباشد                                         |
| `escape-reason`        | استثنای عمدی باید دلیل داشته باشد                                                                                               |
| `create-button`        | دکمهٔ «جدید» در صفحهٔ فهرست (جدول، کارت، درخت، تقویم) باید `CreateButton` باشد                                                    |
| `mock-worker`          | پنلی که ماک MSW دارد باید `public/mockServiceWorker.js` داشته باشد                                                              |
| `enum-labels`          | `z.enum()` در فیلتر باید فهرست مقدارها را بگیرد، نه نگاشت برچسبی که به `options` داده می‌شود                                     |
| `filter-options`       | فیلتر `z.enum()` در `tableSearch` باید `options` (مقدار به برچسب) داشته باشد، مگر `hidden` باشد یا صفحه فیلترهای خودش را بکشد   |
| `package-export`       | هر نامی که از `@bonyad/ravand/<module>` ‏import می‌شود واقعاً وجود داشته باشد                                                      |
| `wrapper`              | بخش‌های جدول داخل `<table.AppTable>` و `form.SubmitButton` داخل `<Form>` یا `<form.AppForm>` باشد                                |
| `mock-path`            | `api.ts` همان مسیرهایی را صدا بزند که هندلرهای MSW با همان پیشوند جواب می‌دهند (مسیر بدون هندلر به‌صورت پیشنهاد گزارش می‌شود)      |
| `blank-page`           | صفحه تا آماده شدن دادهٔ `useQuery` مقدار `null` برنگرداند                                                                        |
| `tab-index`            | روت `TabLayout` یک `index.tsx` (یا ریدایرکت در `beforeLoad`) داشته باشد                                                         |
| `utc-day`              | پیشنهاد: `Date` محلی با `toISOString().slice(0, 10)` قالب‌بندی نشود                                                              |
| `conditional-required` | پیشنهاد: فیلد اجباری اسکیما فقط به‌صورت شرطی رندر شده است                                                                        |
| `cell-digits`          | پیشنهاد: ستون شماره تلفن یا کد ملی در پنل فارسی از `<cell.LtrCell digits />` استفاده کند                                        |
| `error-message`        | پیشنهاد: `errors.toMessage` فقط پیام خطای خود API را نشان دهد                                                                   |
| `vendor-split`         | در گروه‌های `codeSplitting` در Vite از `maxSize` استفاده نشود                                                                    |
| `panel-strings`        | پنل به زبانی غیر از فارسی و انگلیسی، `strings` و `uiStrings` ترجمه‌شده بدهد                                                      |

پیشنهادها بعد از خطاها چاپ می‌شوند و باعث شکست `ravand check` نمی‌شوند.

برای ثبت یک استثنای عمدی، در خط بالا (یا همان خط) توضیح بگذارید:

<!-- code 4 -->

`ravand check` از آن خط می‌گذرد و تعداد کل استثناها را گزارش می‌کند تا تیم بتواند مرورشان کند.

## فایل‌هایی که داخل پکیج‌ها هستند

ایجنتی که داخل اپ کار می‌کند، بدون MCP هم می‌تواند مستندات داخل `node_modules` را بخواند:

- **`AGENTS.md`**: دستورهای کوتاه در `node_modules/@bonyad/ui/AGENTS.md` و `node_modules/@bonyad/ravand/AGENTS.md`، آمادهٔ کپی یا ارجاع از `AGENTS.md` پروژهٔ شما.
- **`llms.txt` و مستندات Markdown**: ‏`@bonyad/ui/llms.txt`، ‏`@bonyad/ui/llms-full.txt`، ‏`@bonyad/ui/docs/*` و همین‌ها در `@bonyad/ravand` (‏`dist/llms.txt`، ‏`dist/docs/fields.md`، ‏`dist/docs/staticData.md`، ‏`dist/docs/recipes/*.md`).
- **Skillها**: تعریف‌های TanStack Intent در `packages/ui/skills/` (‏`ui-setup`، ‏`ui-components`، ‏`ui-theme`) و `packages/ravand/skills/` (‏`ravand-setup`، ‏`ravand-routes`، ‏`ravand-list-page`، ‏`ravand-form`، ‏`ravand-dialogs`، ‏`ravand-hotkeys`).

## Sketch

‏Sketch (‏`apps/sketch`) ابزار ساخت نمونهٔ اولیهٔ صفحه‌های پنل با گفتگوست و داخل مخزن بنیاد قرار دارد. مدیر محصول یا طراح صفحه را به فارسی توصیف می‌کند؛ ایجنت یک نمونهٔ واقعی و تعاملی با دادهٔ ساختگی می‌سازد و پیش‌نمایش زنده را کنار گفتگو نشان می‌دهد. بقیه می‌توانند به عنصرها اشاره کنند، نظر بگذارند، متن را همان‌جا ویرایش کنند، نسخه‌ها را مرور کنند و تأیید کنند؛ حاصل توافق در یک `summary.md` ساده نوشته می‌شود.

**منبع**: ‏Sketch بر پایهٔ Sketch اثر Vigen و Mahdi ‏([47vigen.com](https://47vigen.com)) است و با مجوز MIT و ذکر منبع منتشر شده (‏`apps/sketch/LICENSE` و `apps/sketch/NOTICE` را ببینید که بخش‌های برگرفته از `vercel-labs/fx0`، ‏`dyad`، ‏`react-grab`، ‏`shadcn` و `motion-primitives` را هم نام می‌برند).

### ‏Sketch چطور از بنیاد استفاده می‌کند

- **پنل واقعی روند**: قاب پیش‌نمایش (`apps/sketch/preview/mini-panel.tsx`) یک اپ TanStack Router با `RavandProvider`، ‏`guard()` و `MainLayout` است. هر گفتگو یک دمو زیر `apps/sketch/demos/<chat>/` با `example.tsx` و `files/` می‌نویسد (`routes.tsx`، ‏`modules/<Feature>/...`، ‏`mock-api.ts`).
- **ایجنت متصل به MCP**: هر نشست به هر دو سرور `bonyad-ui` و `bonyad-ravand` وصل است و می‌تواند `apps/demo/src`، ‏`packages/ui/src`، ‏`packages/ravand/src` و `docs/` را ببیند.
- **بررسی خودکار هر نوشتن**: ‏Sketch فایل‌های ساخته‌شده را بررسی می‌کند (`apps/sketch/server/lint/`): مسیر importها، آیکون‌های معتبر Tabler، توکن‌های تم، کلاس‌های منطقی، متن فارسی و قاعده‌های `ravand check`. پیش‌نمایش زنده را هم در Chromium بدون پنجره امتحان می‌کند.

### اجرای محلی Sketch

از ریشهٔ مخزن بنیاد:

<!-- code 5 -->

در `apps/sketch/.env.local` مقدارهای `AGENT_BASE_URL`، ‏`AGENT_API_KEY` و `AGENT_MODEL` را بگذارید (هر سرویس سازگار با Anthropic). ‏`AGENT_EFFORT` (‏`low`، ‏`medium`، ‏`high`، ‏`xhigh`، ‏`max`) و `FIGMA_TOKEN` اختیاری‌اند. بعد اپ را اجرا کنید:

<!-- code 6 -->

گفتگو و API روی `http://localhost:6010` و پیش‌نمایش زنده روی `http://localhost:6011` است. گفتگوها، نسخه‌ها و وضعیت ایجنت زیر `apps/sketch/.sketch/` ذخیره می‌شوند.

برای اجرا در Docker (همراه Chromium و سرورهای MCP بیلدشده) روی پورت `4222` (پیش‌نمایش روی `4223`):

<!-- code 7 -->

## راهنماهای مرتبط

- شروع یک اپ تازه: [ساخت اولین صفحه](/docs/start).
- مسیرها، ورود و لایه‌های روند: [ساخت پنل ادمین](/docs/panel).
- انتقال تدریجی: [استفاده از بنیاد در چند تیم](/docs/adoption).
