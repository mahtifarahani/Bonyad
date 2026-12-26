# اللغات والاتجاه

تعمل حزمتا `@bonyad/ui` و`@bonyad/ravand` بأي لغة، من اليمين إلى اليسار أو من اليسار إلى اليمين. **اتجاه القراءة واللغة منفصلان:** يتحكم `DirectionProvider` في التخطيط واتجاه أسهم لوحة المفاتيح فقط، بينما يتحكم `LocaleProvider` في النصوص المدمجة للمكونات والأرقام والتقويم والعملة.

ويظل مبدأ البيانات ثابتاً في كل لغة: **العرض** موطَّن للشخص الذي يستخدم التطبيق، بينما تبقى **البيانات** صالحة للمعالجة الآلية (`number`، ونصوص ISO بصيغة `"yyyy-MM-dd"`، و`Date`، و`File[]`).

تُعد الإنجليزية (`en-US`، LTR) الإعداد الافتراضي عند عدم تركيب أي مزوّد. تأتي نصوص الإنجليزية والفارسية مدمجة، وتحظى الفارسية بعناية إضافية (التقويم الجلالي، وتفقيط الأرقام، وخط YekanBakh المدمج). وتعمل أي لغة أخرى عبر تنسيق `Intl` وقاموس `strings` الخاص بها.

## فصل اللغة عن الاتجاه

### `DirectionProvider`

أحِط تطبيقك بالمكون [`DirectionProvider`](/docs/ui/direction) من `@bonyad/ui/direction` وحافظ على تزامن خاصيته `direction` مع `<html dir>`:

<!-- code 1 -->

يضبط `DirectionProvider` اتجاه القراءة في Base UI ويبقي المكونات الحساسة للاتجاه، مثل [`Calendar`](/docs/ui/calendar) و[`Carousel`](/docs/ui/carousel) و[`Sidebar`](/docs/ui/sidebar) و[`Sheet`](/docs/ui/sheet) و[`Toaster`](/docs/ui/sonner)، متزامنة:

- **[`Calendar`](/docs/ui/calendar):** يربط أسهم لوحة المفاتيح باتجاه القراءة النشط (`ArrowLeft` ينتقل إلى اليوم التالي في RTL).
- **[`Carousel`](/docs/ui/carousel):** يضبط اتجاه التمرير وأسهم لوحة المفاتيح واتجاه أسهم التنقل.
- **[`Sidebar`](/docs/ui/sidebar) و[`Sheet`](/docs/ui/sheet):** يضع `Sidebar` في بداية السطر (اليمين في RTL واليسار في LTR) و`Sheet` في نهاية السطر افتراضياً.

لا يغيّر `DirectionProvider` النصوص أو الأرقام أو العملة أو التقويم أبداً، وقيمة خاصيته `direction` الافتراضية هي `"ltr"`.

### `LocaleProvider` و`useLocale`

أحِط تطبيقك بـ `LocaleProvider` من `@bonyad/ui/locale` لضبط وسم `locale` وفق BCP 47، ورمز العملة الاختياري `currency` وفق ISO 4217، وقاموس `strings` الاختياري (`Partial<UiStrings>`). وحافظ على تزامن `<html lang>` مع `locale`:

<!-- code 2 -->

في أي لغة أخرى، تأتي الأرقام والفواصل وأسماء الأشهر وأول يوم في الأسبوع ورموز العملات من `Intl`. مرّر `strings` الخاصة بك لتسميات المكونات المدمجة (وأي مفتاح يُترك يعود إلى الإنجليزية):

<!-- code 3 -->

يمكنك تداخل `LocaleProvider` داخل آخر عندما تستخدم منطقة واحدة من الصفحة لغة أو عملة مختلفة. وداخل المكونات، استدعِ `useLocale()` لتنسيق القيم بالطريقة نفسها التي تنسّقها بها حقول Bonyad:

<!-- code 4 -->

### داخل لوحة Ravand (`RavandProvider`)

يركّب `RavandProvider` كلاً من `DirectionProvider` و`LocaleProvider` نيابةً عنك. وافتراضياً يضبط `locale="en-US"` و`dir={localeDirection(locale)}` (`"ltr"`):

<!-- code 5 -->

### تبديل اللغة أثناء التشغيل

استخدم `localeDirection(locale)` من `@bonyad/ui/lib/locale` لاستنتاج `'rtl'` أو `'ltr'` من وسم لغة BCP 47، وحدّث `document.documentElement.lang` و`document.documentElement.dir` و`DirectionProvider` و`LocaleProvider` معاً:

<!-- code 6 -->

يحدّث ضبط `lang` حزمة الخطوط الواعية بنظام الكتابة ويُعلم التقنيات المساعدة بصوت النطق المناسب، بينما يعكس `dir` و`DirectionProvider` التخطيط وموضع النوافذ العائمة. وللقيم ذات الاتجاه اليساري بطبيعتها (البريد الإلكتروني، أرقام الهواتف، مفاتيح API، رموز SKU) داخل شاشة RTL، ضع `dir="ltr"` مباشرة على الحقل أو العنصر النصي.

### اختيار الأرقام أو التقويم من وسم اللغة

تختار لاحقات Unicode في BCP 47 تقويماً آخر (`ca`) أو نظام أرقام آخر (`nu`) من دون تغيير اللغة:

<!-- code 7 -->

### نصوص الواجهة المدمجة (`@bonyad/ui/lib/ui-strings`)

يصدّر `@bonyad/ui/lib/ui-strings` كلاً من `UiStrings` و`enUiStrings` و`faUiStrings` و`UiStringsContext` و`useUiStrings()`. يختار `LocaleProvider` قاموس `faUiStrings` للغات `fa-*` و`enUiStrings` لما سواها، ثم يدمج فوقها أي تجاوز تمرره في `strings`.

### الخطوط حسب نظام الكتابة

يعيّن `theme.css` الخط `--ui-font-fa` (YekanBakh) للغات المكتوبة بالحرف العربي (`fa`، `ar`، `ur`، `ckb`، `ps`، `sd`، `ug`) والخط `--ui-font-en` (Inter / النظام) لبقية اللغات اعتماداً على `lang`، لا `dir` أبداً. ولنظام كتابة لا تغطيه أي من الحزمتين (مثل اليابانية)، استهدف `:lang(...)` بعد استيراد `@bonyad/ui/styles.css`:

<!-- code 8 -->

### الحدود الحالية

- **الترجمات:** تأتي نصوص الإنجليزية والفارسية فقط مدمجة مع `@bonyad/ui` و`@bonyad/ravand`. أي لغة أخرى تقدّم قاموس `strings` الخاص بها (و`uiStrings` في Ravand)، وتعود المفاتيح غير المزوَّدة إلى الإنجليزية.
- **التقاويم:** يعرض `DatePicker` و`DateRangePicker` شبكات التقويم الجلالي (`persian`) أو الميلادي. والتقاويم التي لا تملك شبكة عرض (مثل الهجري أو العبري) تعود إلى التقويم الميلادي ليبقى المنتقي والنص المنسّق متطابقين.

## المكونات المتكيفة مع اللغة

يقدّم `@bonyad/ui` إضافات متكيفة مع اللغة مكتوبة بأسلوب shadcn ومصدَّرة على المستوى نفسه بجانب المكونات الأساسية.

| المكون                                          | الاستيراد                       | عقد القيمة                                                |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | مزوّد / خطاف                                               |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                              |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`                 |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (خصائص DayPicker القياسية `selected` / `onSelect`) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                          |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                          |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                          |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (خصائص `value` / `onChange` القياسية)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                                  |

تتّبع جميع حقول الإدخال المضافة عقداً موحداً:

- **متحكَّم به أو غير متحكَّم به:** `value` / `defaultValue` / `onValueChange` (باستثناء `PasswordInput` الذي يستخدم خصائص `<input>` القياسية `value` / `defaultValue` / `onChange`).
- **تمرير الخصائص إلى العنصر القابل للتركيز:** تعمل `id` (لربط `FieldLabel htmlFor`) و`name` و`aria-invalid` و`onBlur` و`disabled` تماماً كحقول الإدخال الأصلية داخل [`Field`](/docs/ui/field).
- **التحقق في المخطط أولاً:** لا تفرض المكونات قواعد عمل مثل حدود القيم الصغرى والكبرى أو أحجام الملفات أو أخطاء الحقول المطلوبة؛ احتفظ بهذه القواعد في مخطط النموذج (مثل Zod).

### `DatePicker` و`DateRangePicker`

يتبع كلا المنتقيين `LocaleProvider` في التقويم وأسماء الأشهر وأسماء أيام الأسبوع والأرقام وبداية الأسبوع (`۱۰ آذر ۱۴۰۵` في `fa-IR`، و`Dec 1, 2026` في `en-US`، و`1. Dez. 2026` في `de-DE`). وفي جميع الأحوال تستخدم `value` و`onValueChange` نصوص تاريخ ISO آمنة من فروق المناطق الزمنية (`"2026-12-01"`) أو `null` (و`{ from, to? }` للنطاقات).

- تعود `placeholder` افتراضياً إلى `UiStrings` النشطة (`Pick a date` / `'انتخاب تاریخ'`؛ `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- يعرض `DateRangePicker` شهرين جنباً إلى جنب على سطح المكتب وشهراً واحداً على الهاتف، ويعيّن `rangeSeparator` افتراضياً إلى `' – '` (و`' تا '` في الفارسية).
- تمرّر `calendarProps` أي خاصية للتقويم (مثل `disabled={{ after: new Date() }}` أو `captionLayout="dropdown"`).
- يضع فتح النافذة المنبثقة التركيز مباشرة على اليوم المحدد (أو اليوم الحالي).

<!-- code 9 -->

### `NumberInput` و`NumberStepper` و`useNumberInput`

مبنية على `useNumberField` من [raqam](https://github.com/47vigen/raqam) وتُعرض عبر `Input` من shadcn (أو `InputGroup` لـ `NumberStepper`). تقبل الأرقام الفارسية (`۰–۹`) والعربية (`٠–٩`) واللاتينية (`0–9`) في كل لغة، وتعرض الأرقام والفواصل وفق `LocaleProvider` (أو تجاوز `locale` على مستوى الحقل)، وتُرجع قيمة JavaScript من نوع `number` (أو `null` عند الفراغ).

- `grouping`: يُدرج فواصل الآلاف أثناء الكتابة (`1,250,000` في `en-US`، `1.250.000` في `de-DE`، `۱٬۲۵۰٬۰۰۰` في `fa-IR`) مع الحفاظ على موضع المؤشر.
- `decimal`: يسمح بالجزء العشري ويبدّل `inputMode` من `'numeric'` إلى `'decimal'`.
- `min` و`max` و`step`: يضيف سهما ArrowUp وArrowDown قيمة `step` (ومع Shift: ×١٠) ويتوقفان عند الحدود؛ وتُقيَّد القيم المكتوبة خارج الحدود عند فقدان التركيز.
- يُصدَّر `useNumberInput` لتتمكن من إعادة استخدام السلوك نفسه داخل أغلفة `<input>` مخصصة.

<!-- code 10 -->

### `MoneyInput`

يغلّف `useNumberInput` داخل [`InputGroup`](/docs/ui/input-group) مع تفعيل `grouping` وإضافة وحدة العملة في نهاية السطر.

- تعود `unit` افتراضياً إلى رمز عملة `currency` في `LocaleProvider` (مثل `€` لـ `EUR` و`$` لـ `USD`)، أو `'تومان'` في الفارسية عند عدم تعيين `currency`، أو لا شيء عند غياب كليهما. مرّر `unit` لعرض أي تسمية مخصصة أو `React.ReactNode`.
- تفعّل العملات ذات الكسور العشرية خاصية `decimal` تلقائياً (ويمكن تعطيلها عبر `decimal={false}`).

<!-- code 11 -->

### `PasswordInput`

مكون [`InputGroup`](/docs/ui/input-group) يحتوي على حقل `<input>` لكلمة المرور بسمة `dir="ltr"` وزر إظهار/إخفاء في نهاية السطر مع `aria-pressed`.

- تتجاوز `toggleLabel` التسمية المتاحة لزر التبديل (افتراضياً `UiStrings['Show password']`).
- يستخدم خصائص `<input>` القياسية (`value` و`defaultValue` و`onChange` و`autoComplete`).

### `FileDropzone`

منطقة رفع بالسحب والإفلات وقائمة للملفات المختارة مبنية من [`Empty`](/docs/ui/empty) و[`Item`](/docs/ui/item). يبقى حقل الملف الأصلي مخفياً (`tabIndex={-1}` و`aria-hidden`) بينما ترتبط `id` بزر التشغيل القابل للوصول بلوحة المفاتيح.

- `value` / `defaultValue` / `onValueChange`: من نوع `File[]`
- `accept` و`multiple` (افتراضياً `false`) و`disabled`
- تأتي التسميات الافتراضية (`title` و`description` و`buttonLabel` و`removeLabel`) من `UiStrings` في `LocaleProvider`، وتُنسَّق أحجام الملفات عبر `Intl.NumberFormat` باللغة النشطة (`12 kB` في `en-US` و`۱۲ کیلوبایت` في `fa-IR`).

## أدوات التنسيق المحلية (`@bonyad/ui/lib/locale`)

داخل مكونات React، فضّل `useLocale()` من `@bonyad/ui/locale`. وخارج React (المخططات، الخوادم، الاختبارات)، استورد من `@bonyad/ui/lib/locale`:

| الدالة             | التوقيع                                                                           | مثال على الناتج                                                                     |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` ← `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` ← `'rtl'`، `localeDirection('de-DE')` ← `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` ← `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` ← `'€'`، `moneyUnit('fa-IR')` ← `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` ← `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` ← `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` ← `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` ← `new Date(2026, 11, 1)`                              |

> **لماذا تهم دالتا `parseISODate` / `toISODate`:** تحلّل `new Date('2026-12-01')` في JavaScript نصوص التاريخ وحدها بوصفها منتصف الليل بتوقيت UTC، ما قد يزيح التاريخ يوماً للخلف في المناطق الزمنية السالبة. أما `formatDate` و`DatePicker` و`DateRangePicker` و`parseISODate` و`toISODate` فتفسّر `yyyy-MM-dd` دائماً بالتوقيت المحلي حتى لا تنحرف اختيارات التقويم يوماً واحداً.

## دعم الفارسية

تحصل الفارسية على نصوص مدمجة (`faUiStrings` و`faRavandStrings`)، وخط YekanBakh المدمج، وشبكات التقويم الجلالي، وأدوات مخصصة للفارسية فقط.

### `JalaliCalendar`

يغلّف [`Calendar`](/docs/ui/calendar) بحزمة `@daypicker/persian`: أسماء الأشهر والأيام الفارسية، والأرقام الفارسية (`numerals="arabext"`)، وبداية الأسبوع يوم السبت، و`dir="rtl"` افتراضياً. تعمل كل خصائص `react-day-picker`، والتواريخ الداخلة والخارجة هي كائنات `Date` القياسية في JavaScript.

<!-- code 12 -->

### الأدوات الخاصة بالفارسية فقط (`@bonyad/ui/lib/persian`)

تبقى `@bonyad/ui/lib/persian` متاحة للتطبيقات الفارسية الخالصة والأدوات المخصصة للفارسية (تنسّق دائماً وفق `fa-IR`، بالإضافة إلى `numberToWords` و`parseJalaliDate`):

| الدالة            | التوقيع                                                                             | مثال على الناتج                                         |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` ← `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` ← `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` ← `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` ← `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` ← `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` ← `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` ← `'۳ ساعت پیش'`        |

يُعاد تصدير `toLatinDigits` و`isISODate` و`toISODate` و`parseISODate` من `@bonyad/ui/lib/persian` أيضاً.

## تخطيطات الهاتف وتجاوز التسميات الموضعي

استخدم `useIsMobile` للسلوك الذي يحتاج إلى التغيير دون ٧٦٨ بكسل CSS. يعيد `false` في التصيير الأولي ثم يقرأ عرض الشاشة داخل تأثير. واستخدم CSS المتجاوب للتخطيط ليبقى الرسم الأول مستقراً.

داخِل `LocaleProvider` مع `strings` لتجاوز التسميات المدمجة داخل مكون واحد أو شجرة فرعية من دون تغيير اللغة الخارجية:

<!-- code 13 -->

## الخطوات التالية

- تعرّف على حزم الخطوط الواعية بنظام الكتابة والفئات المنطقية في [التنسيق والسمات](/docs/styling).
- راجع التنقل بلوحة المفاتيح في RTL/LTR وقواعد قارئات الشاشة في [إتاحة الوصول](/docs/accessibility).
- استكشف توثيق المكونات لكل من [Date Picker](/docs/ui/date-picker) و[Money Input](/docs/ui/money-input) و[File Dropzone](/docs/ui/file-dropzone).
