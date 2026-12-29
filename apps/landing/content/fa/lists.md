# فهرست‌ها و جدول‌ها

`@bonyad/ravand/table`، ‏TanStack Table v9 (‏`createTableHook`) را با پارامترهای search در TanStack Router و کامپوننت‌های جدول `@bonyad/ui` کنار هم می‌گذارد. فیلتر، ترتیب و صفحه در URL می‌مانند؛ پس با رفرش، دکمهٔ بازگشت یا فرستادن لینک، همان نما دیده می‌شود.

## یک فهرست سروری چطور ساخته می‌شود

هر فهرستی که داده‌اش از سرور می‌آید چهار قدم دارد:

1. **قرارداد URL** را در `schemas.ts` با `tableSearch(...)` تعریف کنید.
2. **پارامترها را روی روت بررسی و تمیز کنید**، با `validateSearch` و `search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **پارامترها را به ورودی API تبدیل کنید**، در `api.ts` و با `queryOptions`.
4. **روت را به جدول وصل کنید**، در `Page.tsx` با ریختن `useTableSearch(route, schema)` داخل `useAppTable(...)`.

فیلتر، ترتیب یا شمارهٔ صفحه را هیچ‌وقت در `useState` نگه ندارید.

## تعریف اسکیمای URL با `tableSearch`

`tableSearch()` یک اسکیمای Zod برای فیلتر، ترتیب و صفحه‌بندی می‌دهد. مقدار نامعتبر در URL روت را خراب نمی‌کند و به پیش‌فرض برمی‌گردد.

<!-- code 1 -->

### فیلترهای پشتیبانی‌شده

`table.DataTableToolbar` نوع Zod و `.meta({ label, options, placeholder })` هر فیلتر را می‌خواند و کنترل مناسبش را می‌سازد:

| اسکیما                              | کنترل نوار ابزار                                               | مقدار در URL                      |
| ----------------------------------- | -------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | جستجوی متنی با تأخیر                                           | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | فهرست تک‌انتخابی (`options` مقدار را به برچسب وصل می‌کند)        | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | انتخاب چندتایی در Popover                                      | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | انتخاب بله یا خیر                                              | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                  | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (تقویم زبان: در `fa-IR` جلالی، در بقیه میلادی) | `createdAt=2026-01-01~2026-01-31` |

گزینه‌های `tableSearch`:

- `filters`: نگاشت کلید URL به اسکیمای Zod.
- `sort`: فیلدهای مجاز برای مرتب‌سازی (`sort=total` صعودی، `sort=-total` نزولی).
- `defaultSort`: ترتیب پیش‌فرض، مثلاً `'-createdAt'`.
- `pageSize`: تعداد ردیف پیش‌فرض در صفحه (پیش‌فرض `20`).
- `pageSizes`: گزینه‌های انتخاب تعداد ردیف (پیش‌فرض `[10, 20, 50, 100]`).
- `pagination`: ‏`'offset'` (پیش‌فرض، با `page` از ۱) یا `'cursor'` (رشتهٔ `cursor`).

## وصل کردن اسکیما به روت

`ordersSearch` را به `validateSearch` بدهید و `tableSearchMiddlewares(ordersSearch)` را ثبت کنید. این middleware مقدارهای پیش‌فرض (`page=1`، ‏`pageSize` و `defaultSort`) را از URL برمی‌دارد تا لینک‌ها کوتاه بمانند (`/orders` به‌جای `/orders?page=1&pageSize=10&sort=-createdAt`).

<!-- code 2 -->

## تبدیل وضعیت جستجو به API

ترجمهٔ پارامترها را در `api.ts` نگه دارید تا نام پارامترهای بک‌اند به صفحه‌ها نرسد. با `parseDateRange()` رشتهٔ `dateRange()` را به `{ from, to? }` تبدیل کنید:

<!-- code 3 -->

## تعریف ستون‌ها و سلول‌ها

ستون‌ها را با `createAppColumnHelper<T>()` بسازید که سرستون‌ها و سلول‌های آمادهٔ روند را در اختیار می‌گذارد:

<!-- code 4 -->

نکته‌های ستون:

- `header.DataTableColumnHeader` منوی صعودی، نزولی و پنهان کردن را فقط وقتی نشان می‌دهد که شناسهٔ ستون در `sort` مربوط به `tableSearch` باشد (یا در جدول داخل حافظه، برای هر ستون قابل مرتب‌سازی). برای ستونی که سرستونش JSX است `meta: { label: '...' }` بگذارید تا در منوی ستون‌ها نام خوانا داشته باشد.
- ستون نمایشی با `id: 'actions'` هنگام اسکرول افقی خودش به انتهای خط می‌چسبد.
- `selectColumn<T>()` چک‌باکس انتخاب صفحه و هر ردیف را اضافه می‌کند. چون `useAppTable` به‌طور پیش‌فرض از `row.id` در `getRowId` استفاده می‌کند، انتخاب‌ها با عوض شدن صفحه از بین نمی‌روند.

سلول‌های آماده (همه برای `null`، ‏`undefined` و `''` علامت `—` نشان می‌دهند):

| سلول               | نمایش                                                             | پراپ‌های اضافه                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cell.TextCell`    | متن ساده                                                          | —                                                                                                                                                            |
| `cell.LtrCell`     | متن چپ‌به‌راست در جدول راست‌به‌چپ (کد، ایمیل، تلفن)                   | `digits`                                                                                                                                                     |
| `cell.NumberCell`  | رقم زبان با جداکننده (`tabular-nums`)                             | `options?: Intl.NumberFormatOptions`                                                                                                                         |
| `cell.MoneyCell`   | مبلغ مطابق `locale` و `currency` (‏`$1,250.00`، ‏`۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                                                                                                         |
| `cell.DateCell`    | تاریخ به زبان پنل (`Dec 1, 2026`، ‏`۱۰ آذر ۱۴۰۵`)                  | `withTime?: boolean`                                                                                                                                         |
| `cell.StatusCell`  | `@bonyad/ui/badge` با برچسب، رنگ و ظاهر هر وضعیت                  | `labels`، ‏`colors?` (‏`success` \| `warning` \| `info` \| `destructive` \| `secondary`)، ‏`variants?` (‏`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | آیکون تیک یا ضربدر با متن صفحه‌خوان                                | `yes?`، ‏`no?`                                                                                                                                                |

## نمایش صفحهٔ فهرست

`useTableSearch(route, schema)` را داخل `useAppTable` بریزید. به `useQuery` هم `placeholderData: keepPreviousData` بدهید تا هنگام آمدن صفحه یا فیلتر بعدی، ردیف‌های قبلی با یک نشانگر در گوشه بمانند.

<!-- code 5 -->

### هر بخش جدول چه می‌کند

- `useTableSearch`: ‏`pagination` و `sorting` را از URL می‌خواند، با `replace: true` جابه‌جا می‌شود و با تغییر فیلتر، ترتیب یا اندازهٔ صفحه به صفحهٔ ۱ برمی‌گردد (یا `cursor` را پاک می‌کند).
- `table.DataTableToolbar`: برای هر فیلتر `tableSearch` کنترل می‌گذارد، وقتی فیلتری فعال باشد دکمهٔ پاک کردن فیلترها، `actions` اختیاری در انتهای خط و منوی ستون‌ها (`viewOptions={false}` پنهانش می‌کند). برای جایگزین کردن کنترل‌ها و نگه داشتن پاک کردن فیلترها و منوی ستون‌ها، یک تابع بدهید:

<!-- code 6 -->

- `table.DataTable`: خودش کارت دارد. آن را مستقیم داخل `table.AppTable` بگذارید و دورش `Card` یا کادری با کلاس `bg-card` نگذارید. همهٔ حالت‌های کوئری را خودش نشان می‌دهد: اسکلت ردیف‌ها در `isPending`، حالت خطا با دکمهٔ تلاش دوباره و متن `ErrorsAdapter.toMessage`، حالت خالی با فیلتر و دکمهٔ پاک کردن فیلترها، حالت خالی بدون فیلتر (متنش با `emptyTitle` عوض می‌شود) و کم‌رنگ شدن با نشانگر در `isFetching && !isPending`.
- `table.DataTableSelectionBar`: فقط وقتی ردیفی با `selectColumn()` انتخاب شده باشد دیده می‌شود، تعداد انتخاب‌ها و دکمهٔ لغو را نشان می‌دهد و `(rows, clear)` را به دکمه‌های عملیات گروهی شما می‌دهد.

[نمونهٔ فهرست با صفحه](/docs/recipes/offset-list) و [نمونهٔ عملیات ردیف و گروهی](/docs/recipes/bulk-and-row-actions) را ببینید.

## صفحه‌بندی با کرسر

برای فهرست‌هایی که فقط به آن‌ها اضافه می‌شود یا جدول‌های بزرگ بدون تعداد کل، در `tableSearch` مقدار `pagination: 'cursor'` بگذارید. در URL به‌جای `page`، ‏`cursor` می‌آید:

<!-- code 7 -->

در صفحه، `rowCount` را ندهید و کرسرهای API را به `table.DataTablePagination` بدهید:

<!-- code 8 -->

وقتی صفحهٔ قبل همان صفحهٔ اول است `prev: ''` بدهید (که `?cursor` را از URL پاک می‌کند) و برای غیرفعال کردن دکمه `null` یا `undefined`. [نمونهٔ فهرست با کرسر](/docs/recipes/cursor-list) را ببینید.

`next` و `prev` تابع هم می‌گیرند؛ مثلاً وقتی API کرسر صفحهٔ قبل را نمی‌دهد و خود صفحه کرسرهای قبلی را نگه می‌دارد:

<!-- code 9 -->

برای فهرستی که بلندتر می‌شود، نتیجهٔ `useInfiniteQuery` را به `loadMore` بدهید. آن وقت یک دکمهٔ «نمایش موارد بیشتر» جای صفحه‌ها و تعداد ردیف را می‌گیرد:

<!-- code 10 -->

## عملیات ردیف و عملیات گروهی

برای کارهای مخرب، `OrderRowActions` و `DataTableSelectionBar` را با `ConfirmButton` از `@bonyad/ravand/dialog` همراه کنید:

<!-- code 11 -->

در عملیات گروهی، بعد از موفق شدن میوتیشن `clear()` (ورودی دوم `DataTableSelectionBar`) را صدا بزنید تا نوار بعد از حذف ردیف‌ها بسته شود.

## جدول داخل حافظه و سلول‌های سفارشی

برای جدول کوچکی داخل تب جزئیات یا دیالوگ که به وضعیت در URL یا صفحه‌بندی نیاز ندارد، مستقیم `useAppTable({ columns, data })` را صدا بزنید:

<!-- code 12 -->

برای ثبت سلول یا سرستون مخصوص پروژه، `ravandTableOptions` را با `createTableHook` در TanStack Table v9 در `src/modules/Panel/table.ts` گسترش دهید:

<!-- code 13 -->

`@bonyad/ravand` برای TanStack Table v9 نوشته شده که وضعیت جدول را با `table.state` می‌دهد، نه `table.getState()`. همهٔ exportها در [مرجع Table](/docs/ravand/table) است.
