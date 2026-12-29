# القوائم والجداول

يجمع `@bonyad/ravand/table` بين TanStack Table v9 (`createTableHook`) ومعاملات البحث في TanStack Router ومكونات جدول البيانات في `@bonyad/ui`. تبقى الفلاتر والترتيب وترقيم الصفحات في الرابط بحيث تحفظ إعادة التحميل وسجل المتصفح والروابط المشارَكة عرض القائمة نفسه بدقة.

## كيف تتكامل القائمة الخادمية

تتّبع كل قائمة مدعومة بالخادم مساراً موحداً من أربع خطوات:

1. **عرّف عقد الرابط** في `schemas.ts` عبر `tableSearch(...)`.
2. **تحقق من معاملات البحث ونظّفها** على المسار باستخدام `validateSearch` و`search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **حوّل معاملات البحث إلى معاملات API** في `api.ts` باستخدام `queryOptions`.
4. **اربط المسار بالجدول** في `Page.tsx` بتمرير `useTableSearch(route, schema)` داخل `useAppTable(...)`.

لا تخزّن الفلاتر أو الترتيب أو أرقام الصفحات في `useState` في React أبداً.

## تعريف مخطط الرابط باستخدام `tableSearch`

تعيد `tableSearch()` مخطط Zod يغطي الفلاتر والترتيب والترقيم. وتعود قيم نص الاستعلام غير الصالحة تلقائياً إلى القيم الافتراضية بدلاً من تعطيل المسار.

<!-- code 1 -->

### مخططات الفلاتر المدعومة

يقرأ `table.DataTableToolbar` نوع Zod و`.meta({ label, options, placeholder })` لكل فلتر لتوليد عنصر التحكم المناسب:

| المخطط                              | عنصر التحكم في شريط الأدوات                                     | القيمة في الرابط                  |
| ----------------------------------- | -------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | حقل بحث نصي بتأخير مؤقت                                        | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | قائمة منسدلة لاختيار واحد (`options` تربط القيم بالتسميات)      | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | نافذة منبثقة لاختيار متعدد                                      | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | قائمة اختيار نعم/لا                                             | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                  | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (تقويم اللغة: جلالي في `fa-IR` وميلادي لغيرها) | `createdAt=2026-01-01~2026-01-31` |

خيارات `tableSearch`:

- `filters`: خريطة تربط مفتاح الرابط بمخطط Zod.
- `sort`: أسماء حقول الترتيب المسموح بها (`sort=total` تصاعدي، `sort=-total` تنازلي).
- `defaultSort`: نص الترتيب الاحتياطي مثل `'-createdAt'`.
- `pageSize`: عدد الصفوف الافتراضي في الصفحة (الافتراضي `20`).
- `pageSizes`: الخيارات الظاهرة في محدد حجم الصفحة (الافتراضي `[10, 20, 50, 100]`).
- `pagination`: إما `'offset'` (افتراضي، مع `page` يبدأ من ١) أو `'cursor'` (نص `cursor`).

## ربط المخطط بالمسار

مرّر `ordersSearch` إلى `validateSearch` وسجّل `tableSearchMiddlewares(ordersSearch)`. يزيل هذا الوسيط القيم الافتراضية (`page=1` و`pageSize` الافتراضي و`defaultSort`) لتبقى الروابط قصيرة (`/orders` بدلاً من `/orders?page=1&pageSize=10&sort=-createdAt`).

<!-- code 2 -->

## تحويل حالة البحث إلى API

أبقِ ترجمة نص الاستعلام داخل `api.ts` حتى لا تتسرب أسماء معاملات الخادم الخلفي إلى الصفحات. واستخدم `parseDateRange()` لتقسيم نص `dateRange()` إلى `{ from, to? }`:

<!-- code 3 -->

## تعريف الأعمدة والخلايا

ابنِ الأعمدة باستخدام `createAppColumnHelper<T>()` الذي يوفّر مكونات الترويسات والخلايا المسجلة مسبقاً في Ravand:

<!-- code 4 -->

تفاصيل الأعمدة:

- يعرض `header.DataTableColumnHeader` قائمة الترتيب التصاعدي والتنازلي والإخفاء فقط عندما يكون معرّف العمود ضمن مصفوفة `sort` في `tableSearch` (أو على أي عمود قابل للترتيب في جدول داخل الذاكرة). أضف `meta: { label: '...' }` للأعمدة ذات الترويسات المكتوبة بـ JSX لتعرض قائمة إظهار الأعمدة اسماً مقروءاً.
- يلتصق عمود العرض الذي يحمل `id: 'actions'` تلقائياً بنهاية السطر أثناء التمرير الأفقي.
- يضيف `selectColumn<T>()` مربعات تحديد على مستوى الصفحة ولكل صف. ولأن `useAppTable` يستخدم `row.id` كقيمة افتراضية لـ `getRowId`، تبقى التحديدات محفوظة عند التنقل بين الصفحات.

مكونات الخلايا المدمجة (تعرض جميعها `—` للقيم `null` و`undefined` و`''`):

| الخلية             | ما تعرضه                                                            | الخصائص الإضافية                                                                |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `cell.TextCell`    | نص عادي                                                             | —                                                                              |
| `cell.LtrCell`     | نص من اليسار إلى اليمين داخل RTL (الأكواد، البريد، الهواتف)          | `digits`                                                                       |
| `cell.NumberCell`  | أرقام اللغة مع فواصل الآلاف (`tabular-nums`)                          | `options?: Intl.NumberFormatOptions`                                           |
| `cell.MoneyCell`   | مبلغ منسّق وفق `locale` و`currency` (`$1,250.00`، `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                           |
| `cell.DateCell`    | تاريخ بلغة اللوحة (`Dec 1, 2026`، `۱۰ آذر ۱۴۰۵`)                    | `withTime?: boolean`                                                           |
| `cell.StatusCell`  | `@bonyad/ui/badge` مع التسمية والنمط المرتبطين بالحالة              | `labels`، `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | أيقونة صح أو خطأ مع نص لقارئ الشاشة                                 | `yes?`، `no?`                                                                  |

## عرض صفحة القائمة

مرّر `useTableSearch(route, schema)` داخل `useAppTable`، ومرّر `placeholderData: keepPreviousData` إلى `useQuery` لتبقى الصفوف السابقة ظاهرة مع مؤشر تحميل في الزاوية أثناء جلب الصفحة أو الفلتر التالي.

<!-- code 5 -->

### ما يتولاه كل جزء من الجدول

- `useTableSearch`: يقرأ `pagination` و`sorting` من الرابط، ويتنقل باستخدام `replace: true`، ويعود إلى الصفحة ١ (أو يمسح `cursor`) كلما تغيّر فلتر أو ترتيب أو حجم الصفحة.
- `table.DataTableToolbar`: يعرض عناصر التحكم لكل فلتر في `tableSearch`، وزر مسح الفلاتر عند تفعيل أي فلتر، وإجراءات `actions` اختيارية في نهاية السطر، وقائمة إظهار الأعمدة (يخفيها `viewOptions={false}`). مرّر دالة عرض لاستبدال عناصر التحكم المولّدة مع الاحتفاظ بزر مسح الفلاتر وقائمة الأعمدة:

<!-- code 6 -->

- `table.DataTable`: يدير كل حالات الاستعلام تلقائياً: صفوف هيكلية أثناء `isPending`، وحالة خطأ مع زر إعادة محاولة يستخدم `ErrorsAdapter.toMessage`، وحالة فراغ مع فلتر وزر مسح الفلاتر، وحالة فراغ بلا فلتر (يتجاوز `emptyTitle` الرسالة الافتراضية)، وطبقة تحديث خافتة مع مؤشر تحميل أثناء `isFetching && !isPending`.
- `table.DataTableSelectionBar`: لا يظهر إلا عند تحديد صفوف عبر `selectColumn()`، ويعرض عدد الصفوف المحددة وزر إلغاء، ويمرّر `(rows, clear)` إلى أزرار الإجراءات الجماعية لديك.

راجع [وصفة قائمة الإزاحة](/docs/recipes/offset-list) و[وصفة إجراءات الصفوف والإجراءات الجماعية](/docs/recipes/bulk-and-row-actions).

## الترقيم بالمؤشر

للقوائم المتنامية باستمرار أو الجداول الكبيرة من دون عدد إجمالي للصفوف، اضبط `pagination: 'cursor'` في `tableSearch`، فيستخدم الرابط `cursor` بدلاً من `page`:

<!-- code 7 -->

في الصفحة، اترك `rowCount` ومرّر مؤشرات API إلى `table.DataTablePagination`:

<!-- code 8 -->

مرّر `prev: ''` عندما تكون الصفحة السابقة هي الصفحة الأولى (ما يزيل `?cursor` من الرابط)، ومرّر `null` أو `undefined` لتعطيل الزر. راجع [وصفة قائمة المؤشر](/docs/recipes/cursor-list).

يقبل `next` و`prev` دالة أيضاً، لواجهة برمجية بلا مؤشر سابق، حيث تحتفظ الصفحة بالمؤشرات التي مرّت بها:

<!-- code 9 -->

للقائمة التي تنمو، مرّر نتيجة `useInfiniteQuery` في `loadMore`. عندها يحل زر واحد لتحميل المزيد محل الصفحات وحجم الصفحة:

<!-- code 10 -->

## إجراءات الصفوف والإجراءات الجماعية

اقرن `OrderRowActions` و`DataTableSelectionBar` مع `ConfirmButton` من `@bonyad/ravand/dialog` للعمليات التدميرية:

<!-- code 11 -->

في الإجراءات الجماعية، استدعِ `clear()` (المعامل الثاني لـ `DataTableSelectionBar`) بعد نجاح التعديل حتى يُغلق الشريط فور حذف الصفوف.

## الجداول داخل الذاكرة والخلايا المخصصة

للجداول الصغيرة داخل تبويب تفاصيل أو نافذة منبثقة لا تحتاج إلى حالة في الرابط أو ترقيم صفحات، استدعِ `useAppTable({ columns, data })` مباشرة:

<!-- code 12 -->

ولتسجيل خلايا أو ترويسات خاصة بمشروعك، وسّع `ravandTableOptions` عبر `createTableHook` في TanStack Table v9 داخل `src/modules/Panel/table.ts`:

<!-- code 13 -->

لاحظ أن `@bonyad/ravand` يستهدف TanStack Table v9، حيث تُقرأ حالة الجدول عبر `table.state` لا `table.getState()`. راجع [مرجع واجهة Table](/docs/ravand/table) لجميع التصديرات.
