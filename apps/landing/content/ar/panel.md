# بناء لوحة تحكم باستخدام Ravand

تُكمّل `@bonyad/ravand` حزمة `@bonyad/ui` لبناء لوحات التحكم. فهي تربط TanStack Router وTanStack Query وTanStack Table وTanStack Form بحزمة `@bonyad/ui`، فتجهّز دوال إنشاء TanStack مسبقاً وتضيف هيكل اللوحة وحراس المصادقة والقوائم المرتبطة بالرابط وحقول النماذج والنوافذ الأمرية من دون إخفاء واجهات TanStack. **حزمة `@bonyad/ui` مطلوبة** إلى جانب `@bonyad/ravand`.

استورد كل ميزة من مسار وحدتها الفرعي المخصص، فلا يوجد تصدير جذري:

| المسار الفرعي            | الغرض                                                                                     | المرجع                               |
| ------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------ |
| `@bonyad/ravand/app`     | `RavandProvider`، `createQueryClient`، `ErrorsAdapter`                                    | [مرجع App](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | `staticData` المطبّعة، `guard()`، `useCan`، `useMenu`، `useBreadcrumbs`، الصفحات الافتراضية | [مرجع Router](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`، `MainLayoutError`، `PageLayout`، `TabLayout`                                | [مرجع Layouts](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`، `tableSearch`، `useTableSearch`، أجزاء جدول البيانات والخلايا               | [مرجع Table](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`، `Form`، `FormActions`، `useLeaveGuard`، حقول `field.*` المرتبطة             | [مرجع Form](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`، `showModal`، `FormDialog`، `ConfirmButton`، `showConfirm`                  | [مرجع Dialog](/docs/ravand/dialog)   |

## التثبيت والإعداد

إذا لم تجهّز `@bonyad/ui` بعد، ابدأ بدليل [ابنِ شاشتك الأولى](/docs/start). ثم أضف `@bonyad/ravand` (مع `@bonyad/ui` واعتمادات TanStack المرافقة) إضافةً إلى `@bonyad/ravand-mcp` لسطر أوامر `ravand` (`ravand add` و`ravand check`):

<!-- code 1 -->

إذا كنت تكتب الشيفرة مع مساعد ذكاء اصطناعي (Claude Code، أو Cursor، أو Codex، وغيرها)، أضف **كلا** خادمي MCP إلى إعداداته؛ فلوحة التحكم تستخدم كلاً من `@bonyad/ui` و`@bonyad/ravand`، ولا تحتوي `@bonyad/ravand-mcp` على مكونات الواجهة (راجع [المساعدون وخوادم MCP وCLI وSketch](/docs/agents) لملف `.mcp.json`):

<!-- code 2 -->

استورد كلا ملفي الأنماط مرة واحدة في ملف CSS الجذري لتطبيقك (مثلاً `src/styles/index.css`). يتضمن `@bonyad/ui/styles.css` بالفعل Tailwind، لذا لا تضف `@import "tailwindcss"` مرة أخرى.

<!-- code 3 -->

اضبط إضافة TanStack Router لـ Vite بالخيار `routeToken: '__layout'` حتى تستخدم ملفات تخطيط المجلدات الاسم `__layout.tsx`:

<!-- code 4 -->

## محوّل الأخطاء وعميل الاستعلام

ضع تحليل أخطاء الخادم الخلفي في ملف واحد (`src/modules/Panel/errors.ts`) لتتشارك النماذج والجداول ونوافذ التأكيد والإشعارات المنبثقة الربط نفسه:

<!-- code 5 -->

مرّر المحوّل إلى `createQueryClient({ errors })`. يعيد هذا عميل TanStack `QueryClient` قياسياً بإعدادات مناسبة للوحات التحكم:

- لا تعيد الاستعلامات الجلب عند عودة التركيز إلى النافذة، ولا تعيد محاولة أخطاء HTTP 4xx أبداً (عبر `errors.toStatus`)، وتعيد محاولة الأعطال الأخرى مرتين على الأكثر.
- لا تعاد محاولة عمليات التعديل (Mutations) أبداً.
- تقرأ عمليات التعديل الناجحة `meta.successMessage` (تعرض إشعار Sonner) و`meta.invalidates` (تبطل كل مفتاح استعلام وتنتظر تحديثه).
- تعرض عمليات التعديل الفاشلة إشعار خطأ واحداً ما لم تكن `meta.errorMessage === false`، أو أرجعت `errors.toFieldErrors(error)` أخطاء حقول، أو وُسم الخطأ بأنه معالَج عبر `markErrorHandled(error)` (وهو ما تستدعيه `Form` و`ConfirmButton` في Ravand تلقائياً).

<!-- code 6 -->

مرّر `config` إلى `createQueryClient({ errors, config })` لتجاوز أي خيار من `QueryClientConfig` في TanStack.

## المصادقة والصلاحيات المطبّعة

لا يخزّن Ravand أي رموز جلسة أو حالة مستخدم. بدلاً من ذلك، عرّف اتحاد الصلاحيات مرة واحدة عبر توسيع الوحدة في `@bonyad/ravand/router` حتى تفشل الأخطاء الإملائية في `staticData.permission` أو `useCan()` عند ترجمة TypeScript، وصدّر كائن `RavandAuth`:

<!-- code 7 -->

يتحكم حراس المسارات في التنقل على جهة العميل فقط؛ احرص دائماً على فرض الصلاحيات في نقاط النهاية الخلفية أيضاً.

## الموجّه والمزوّد الجذري

أنشئ عميل الاستعلام والموجّه في `src/router.ts`، ومرّر `{ queryClient, auth }` كسياق للموجّه وسجّل صفحات Ravand الافتراضية `PendingPage` و`ErrorPage` و`NotFoundPage`:

<!-- code 8 -->

في `src/main.tsx`، اضبط لغة Zod (استخدم `z.config(z.locales.fa())` لرسائل التحقق الفارسية) واعرض `QueryClientProvider` حول `RouterProvider`:

<!-- code 9 -->

ضع `RavandProvider` في `src/routes/__root.tsx` داخل الموجّه؛ فهذا يتيح للنوافذ المفتوحة أمرياً عبر `showModal` استدعاء `Link` و`useNavigate` وبقية خطافات الموجّه.

<!-- code 10 -->

يوفّر `RavandProvider` كلاً من `DirectionProvider` و`LocaleProvider` و`ThemeProvider` و`HotkeysProvider` و`ErrorsContext` و`ModalProvider` و`Toaster` من Sonner في مكان واحد، فلا تضفها منفصلةً مرة أخرى. يعتمد افتراضياً `locale="en-US"` و`dir={localeDirection(locale)}` (`"ltr"`). وللوحة فارسية RTL، اضبط `<html lang="fa" dir="rtl">` ومرّر `locale="fa-IR"`. ولأي لغة أخرى (مثل الألمانية)، مرّر `locale="de-DE"` و`currency="EUR"` و`strings` (نصوص Ravand) و`uiStrings` (نصوص `@bonyad/ui`)؛ وتعود المفاتيح الناقصة إلى الإنجليزية. راجع [اللغات والاتجاه](/docs/persian).

## التخطيط المحمي والحراس

ضع `guard()` مرة واحدة على مسار التخطيط المحمي من دون مقطع رابط في `src/routes/(app)/__layout.tsx`:

<!-- code 11 -->

مرّر `bottomNavigation` (اختيارياً) إلى `MainLayout` و`MainLayoutError` لتفعيل شريط تنقل سفلي متحرك للهاتف دون `md` (مع `variant: 'floating' | 'docked'` و`maxItems` و`showMore` و`labelVisibility`) بدعم المنطقة الآمنة في Apple iOS (`viewport-fit=cover`). تنتقل عناصر القائمة الزائدة إلى زر «المزيد» الذي يفتح درج الشريط الجانبي للهاتف، ويمكن للمسارات الانضمام أو الاستثناء عبر `staticData.menu.bottom`.

عند كل تنقل تحت `/(app)`:

1. إذا كانت `auth.isAuthenticated()` تساوي `false`، يطلق `guard()` إعادة توجيه إلى `${auth.loginPath}?redirect=<encoded current href>`.
2. يفحص قيمة `staticData.permission` في كل مسار مطابق. وإذا فشل أي منها في `auth.can(permission)`، يرمي `AccessDeniedError`.
3. يغلّف `MainLayoutError` صفحة `ErrorPage` داخل `MainLayout`، فتبقى قائمة الشريط الجانبي ظاهرة في شاشة «الوصول مرفوض» ليتمكن المستخدم من الانتقال إلى مكان آخر.

تجيب `auth.isAuthenticated()` فوراً. إذا كانت الجلسة لا تعود إلا بعد طلب (رمز محفوظ في الذاكرة أو ملف تعريف ارتباط للتجديد)، فسيُعامَل المستخدم المسجّل كأنه خارج بعد إعادة تحميل الصفحة. مرّر `ready` لتنتظره `guard()` أولاً. أعد الـ promise نفسه في كل مرة، لأن `guard()` تستدعيه قبل كل تنقل. يجب أن ينتهي `refreshSession` بنجاح عندما لا يكون أحد مسجّلاً، وأن يفشل فقط عند فشل الطلب نفسه، فيعرض المسار صفحة الخطأ.

<!-- code 12 -->

داخل مكونات الصفحات، لا تكرّر فحص صلاحية المسار أبداً؛ استخدم `useCan()` فقط لعناصر الواجهة المشروطة مثل أزرار الإجراءات أو الأعمدة:

<!-- code 13 -->

راجع [وصفة الإعداد](/docs/recipes/setup) و[وصفة المسار المرفوض](/docs/recipes/denied) للاطلاع على الملفات الكاملة من التطبيق التجريبي.

## البيانات الوصفية للمسار والتخطيطات

يوسّع `@bonyad/ravand/router` النوع `StaticDataRouteOption` في TanStack Router بخمسة حقول:

| الحقل                                                                                     | يُستخدم من قِبل                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `title?: string`                                                                          | تسمية الشريط الجانبي، وتسمية التبويب، ومسار التنقل (`useBreadcrumbs`)، وعنوان `PageLayout`، و`document.title`      |
| `icon?: RouteIcon`                                                                        | أيقونة Tabler تُعرض في `MainLayout` عبر `useMenu()`                                                                 |
| `permission?: Permission`                                                                 | يفرضها `guard()`؛ المسارات بلا صلاحية تُخفى من `useMenu()` و`TabLayout`                                               |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | يضيف مساراً بلا معاملات إلى الشريط الجانبي بترتيب تصاعدي؛ ويعرض `badge` مكوّناً بجانب العنوان، مثل عدد العناصر المفتوحة |
| `tab?: { order?: number; badge?: ComponentType }`                                         | يضيف مساراً فرعياً كتبويب رابط داخل `TabLayout` للمسار الأب                                                           |

### تخطيط القسم (`__layout.tsx`)

يحدد ملف `__layout.tsx` الخاص بالمجلد عنوان مسار تنقل مشتركاً وصلاحية على مستوى القسم لكل المسارات الفرعية:

<!-- code 14 -->

احتفظ بالمسارات المتداخلة داخل مجلدات تحوي `__layout.tsx` بدلاً من ملفات مسطحة بنقاط مثل `orders.new.tsx` من دون تخطيط `orders.tsx`، لأن ذلك يصطدم بخلل في مولّد إضافة TanStack Router.

### MainLayout

يعرض `MainLayout` مكون `Sidebar` من shadcn مملوءاً عبر `useMenu()` (ويتحول إلى `Sheet` على الهاتف) وترويسة `SidebarInset` مع `SidebarTrigger`. مرّر `brand` لترويسة الشريط الجانبي و`toolbar` لعناصر الشريط العلوي مثل قائمة المستخدم أو مشغّل لوحة الأوامر.

### PageLayout

يعرض `PageLayout` إطار الصفحة فقط: مسار تنقل `Breadcrumb` من `useBreadcrumbs()` متى كان المسار متداخلاً (وتُدمج العناوين المتتالية المتطابقة بين التخطيط ومسار الفهرس في عنصر واحد)، وعنوان الصفحة `<h1>`، و`description` و`actions` اختيارياً، و`children`. كما يحدّث `document.title`. روابط مسار التنقل إلى قائمة تستدعي `useRememberList('orders', search)` تفتحها بآخر مرشحات وترتيب وصفحة كانت عليها.

<!-- code 15 -->

للمحادثة أو الخريطة أو اللوحة، يجعل `fill` ارتفاع الصفحة مساوياً لارتفاع الشاشة تماماً. ويأخذ الجزء القابل للتمرير `min-h-0 flex-1 overflow-y-auto`:

<!-- code 16 -->

### TabLayout

استخدم `TabLayout` كمكون لمسار أب تعلن مساراته الفرعية عن `staticData.tab`. يعرض كل تبويب رابط `<Link>` حقيقياً بحيث تملك التبويبات روابط ويعمل سجل المتصفح، وتُخفى التبويبات التي تفشل `permission` الخاصة بها في `useCan()` بينما يواصل `guard()` حظر الوصول المباشر بالرابط.

<!-- code 17 -->

<!-- code 18 -->

تعلن المسارات الفرعية عن `staticData.tab` وتعرض محتوى التبويب فقط (من دون `PageLayout` آخر):

<!-- code 19 -->

راجع [وصفة التبويبات](/docs/recipes/tabs) لعرض تفاصيل كامل يعمل فعلياً.

## بنية المشروع الموصى بها

تبقي لوحات Ravand ملفات التوجيه خفيفة وتضع منطق كل ميزة في مجلدات `src/modules/<Feature>/` متكررة البنية:

<!-- code 20 -->

القواعد الأساسية التي يفرضها [`ravand check`](/docs/agents):

- لا تصدّر ملفات المسارات إلا `Route`، من دون خطافات أو مكونات أو دوال جلب بيانات.
- تقرأ الصفحات المعاملات ومعاملات البحث عبر `getRouteApi(...)` بدلاً من استيراد ملفات المسارات.
- توضع صفحات الميزات الرئيسية في `modules/<Feature>/Page.tsx` (وتصدّر `<Feature>Page`)؛ وتوضع الصفحات الفرعية في وحدات فرعية متكررة بنمط PascalCase في `modules/<Feature>/modules/<Sub>/Page.tsx` (وتصدّر `<Feature><Sub>Page`، مع جواز المفرد).
- يوضع كل مكون في `components/<Name>/<Name>.tsx` مع ملف تصدير `index.ts` (خارج مجلد `components/ui` المنسوخ).
- وحدها ملفات `modules/<Feature>/api.ts` (أو `api.ts` في وحدة فرعية) ومجلد `modules/API/` تستدعي عميل HTTP أو `fetch`.
- استخدم `@/...` للاستيراد بين الوحدات (والملفات المشتركة `@/components` و`@/hooks` و`@/utils`)، واستخدم المسارات النسبية داخل الوحدة نفسها.

## الخطوات التالية

- ابنِ جداول مرتبطة بالرابط وترقيماً للصفحات في [القوائم والجداول](/docs/lists).
- ابنِ نماذج قابلة لإعادة الاستخدام وتحققاً ونوافذ في [النماذج والنوافذ](/docs/forms).
- ولّد الميزات وافحص القواعد تلقائياً عبر [خوادم MCP وCLI وSketch](/docs/agents).
