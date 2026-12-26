# البدء السريع

ابنِ نموذج طلب بحقول مشتركة، وتحقق من المدخلات، ومنتقي تاريخ متكيف مع اللغة، ومبدّل لغة. وعندما يعمل النموذج، أضف `@bonyad/ravand` لبناء [لوحة تحكم Ravand كاملة](/docs/panel).

لديك تطبيق React بالفعل؟ [ثبّت الحزم](#2-install-bonyad-ui-and-tailwind-css-v4) واحتفظ بمشروعك الحالي. وإذا كان فريقك يستخدم Bonyad بالفعل، انتقل مباشرة إلى [مثال النموذج](#6-build-your-first-form) أو [انضم إلى خطة اعتماد جارية](/docs/adoption).

## ما الحزم التي تحتاجها؟

حزمتان تدخلان في تطبيقك، وحزمتان أدوات تطوير لمن يكتب الشيفرة (تشترك الحزم الأربع في رقم إصدار واحد):

- **بناء موقع أو تطبيق:** ابدأ بحزمة `@bonyad/ui`. وإذا كنت تبرمج مع مساعد ذكاء اصطناعي (Claude Code، أو Cursor، أو Codex، وغيرها)، أضف `@bonyad/ui-mcp` إلى إعدادات MCP فيه أيضاً. يعمل تطبيقك بدونها، وتثبيت حزمة MCP لا يفعل شيئاً حتى تُضبط في الإعدادات.
- **بناء لوحة تحكم:** أضف `@bonyad/ravand` فوق `@bonyad/ui` (وهي تكمّل `@bonyad/ui` بالمسارات والجداول والنماذج والتخطيطات والنوافذ) مع `@bonyad/ravand-mcp` (سطر الأوامر وخادم MCP). تستخدم اللوحة كلتا الحزمتين، لذا اضبط **كلا** خادمي `@bonyad/ui-mcp` و`@bonyad/ravand-mcp` لمساعد الذكاء الاصطناعي (لا تحتوي `@bonyad/ravand-mcp` على مكونات الواجهة). راجع [بناء لوحة تحكم](/docs/panel) و[المساعدون وخوادم MCP وCLI وSketch](/docs/agents).

## المتطلبات الأساسية

- **Node.js** 24 (يُوصى به لإعداد Vite أدناه)
- **React** 19 (`react` و`react-dom` بالإصدار `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` بالإصدار `^4.3.0`)

## ١. أنشئ تطبيق Vite مع React وTypeScript

إذا لم يكن لديك مشروع بعد، أنشئ واحداً عبر Vite:

<!-- code 1 -->

يمكنك أيضاً استخدام `npm` أو `yarn` إن أردت، مع استبدال مدير الحزم في الأوامر أدناه.

## ٢. ثبّت `@bonyad/ui` وTailwind CSS v4

ثبّت `@bonyad/ui`، ومكتبة الأيقونات المرافقة (`@tabler/icons-react`)، و`tailwind-variants` لدمج الفئات وبناء الأنماط في شيفرتك، وإضافة Vite الخاصة بـ Tailwind v4:

<!-- code 2 -->

وإذا كنت تكتب الشيفرة مع مساعد ذكاء اصطناعي، أضف `@bonyad/ui-mcp` إلى إعدادات MCP فيه أيضاً:

<!-- code 3 -->

## ٣. فعّل إضافة Tailwind في Vite

سجّل `tailwindcss()` إلى جانب `react()` في `vite.config.ts`:

<!-- code 4 -->

## ٤. استورد ملف الأنماط

استبدل محتوى `src/index.css` باستيراد واحد فقط:

<!-- code 5 -->

تأكد من أن `src/main.tsx` يستورد `./index.css`.

`@bonyad/ui/styles.css` هو ملف الأنماط الوحيد الذي يحتاجه تطبيقك، وهو يضم مسبقاً:

- `@import "tailwindcss"` و`tw-animate-css` وأدوات Tailwind الخاصة بـ shadcn
- `@source '../'` ليمسح Tailwind مكونات `@bonyad/ui` داخل `node_modules` تلقائياً
- رموز سمة OKLCH الفاتحة والداكنة، والانحناءات، وظلال الارتفاع، ورموز الحركة
- خط `YekanBakh` المتغير المدمج (الأوزان `100` إلى `900`)
- لمسات السطوح ومؤشر اليد الافتراضي لعناصر التحكم التفاعلية

**لا** تضف `@import "tailwindcss";` أو توجيه `@source` لحزمة `@bonyad/ui`؛ فذلك يكرّر مخرجات Tailwind ويفسد ترتيب التعاقب.

## ٥. اضبط لغة المستند والاتجاه والمزوّدات الجذرية

يعمل Bonyad بأي لغة، RTL أو LTR. يُضبط اتجاه القراءة (`<html dir>` و`DirectionProvider`) واللغة (`<html lang>` و`LocaleProvider`) بشكل منفصل. ومن دون المزوّدات، تعتمد المكونات الإنجليزية (`en-US`) من اليسار إلى اليمين افتراضياً.

حدّث `index.html`:

<!-- code 6 -->

وللتطبيق الفارسي من اليمين إلى اليسار، استخدم `<html lang="fa" dir="rtl">` بدلاً من ذلك.

بعد ذلك، أحِط تطبيقك بالمكونات [`DirectionProvider`](/docs/ui/direction) و`LocaleProvider` و[`TooltipProvider`](/docs/ui/tooltip) و[`Toaster`](/docs/ui/sonner) في `src/main.tsx`:

<!-- code 7 -->

يضبط `DirectionProvider` اتجاه القراءة في Base UI ويبقي المكونات الحساسة للاتجاه، مثل [`Calendar`](/docs/ui/calendar) و[`Carousel`](/docs/ui/carousel) و[`Sidebar`](/docs/ui/sidebar) و[`Sheet`](/docs/ui/sheet) و[`Toaster`](/docs/ui/sonner)، متزامنة. أما `LocaleProvider` فيضبط النصوص المدمجة للمكونات والأرقام والتقويم والعملة على نحو مستقل (راجع [اللغات والاتجاه](/docs/persian) للفارسية والألمانية وغيرها من اللغات).

> إذا كنت تبني لوحة تحكم باستخدام `@bonyad/ravand`، فإن `RavandProvider` يقدّم `DirectionProvider` و`LocaleProvider` و`TooltipProvider` و`Toaster` نيابةً عنك. راجع [بناء لوحة تحكم](/docs/panel).

## ٦. ابنِ نموذجك الأول

استبدل محتوى `src/App.tsx` بالمثال أدناه. يوضّح هذا المثال:

- تبديل اللغة، واتجاه RTL/LTR (عبر `localeDirection`)، والوضع الفاتح والداكن بشكل متزامن مع `<html>` و`DirectionProvider` و`LocaleProvider`
- حقول نموذج متاحة الوصول باستخدام [`Field`](/docs/ui/field) و`FieldLabel` و`FieldDescription` و`FieldError`
- حقل بريد إلكتروني بكتابة LTR داخل صفحة RTL (عبر `dir="ltr"`)
- [`MoneyInput`](/docs/ui/money-input) متكيف مع اللغة (يقبل الأرقام الفارسية والعربية واللاتينية، ويُخرج `number | null`)
- [`DatePicker`](/docs/ui/date-picker) متكيف مع اللغة (ميلادي في `en-US` وجلالي في `fa-IR`، ويُخرج دائماً نص ISO بصيغة `"yyyy-MM-dd"`)
- فئات Tailwind المنطقية (`ms-auto` و`text-start`) ورموز السمة الدلالية

<!-- code 8 -->

شغّل `pnpm dev` وافتح عنوان الخادم المحلي، ثم جرّب كتابة أرقام فارسية (`۲۵۰۰۰۰۰`) في حقل المبلغ، واختيار تاريخ جلالي بلوحة المفاتيح، والتبديل بين RTL/LTR والوضع الفاتح والداكن.

## القواعد الأساسية

إذا كنت تعرف shadcn/ui، فمعظم التفاصيل مألوفة لديك مباشرة. تذكّر هذه القواعد الخمس:

### ١. مسار استيراد فرعي لكل مكون

لا يوجد تصدير جذري شامل لحزمة `@bonyad/ui`. استورد كل مكون من مساره الفرعي الخاص:

<!-- code 9 -->

| shadcn/ui                           | `@bonyad/ui`                  |
| ----------------------------------- | ----------------------------- |
| `@/components/ui/<name>`            | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                | `@bonyad/ui/hooks/use-mobile` |
| `cn` من `@/lib/utils`               | `cn` من `tailwind-variants`   |
| `cva` من `class-variance-authority` | `tv` من `tailwind-variants`   |

### ٢. الخاصية `render` في Base UI بدلاً من `asChild`

يعتمد `@bonyad/ui` على عناصر Base UI لا Radix UI، ولا توجد فيه خاصية `asChild`. لتركيب المشغّلات وتغيير العنصر المُصيَّر، استخدم الخاصية `render`:

<!-- code 10 -->

مرّر دائماً `nativeButton={false}` عندما تستبدل `render` مكون [`Button`](/docs/ui/button) بعنصر ليس زراً (مثل `a` أو `span` أو `Link` من الموجّه)، حتى يحافظ Base UI على دلالات لوحة المفاتيح وARIA سليمة.

### ٣. أيقونات Tabler مع `data-icon`

استخدم `@tabler/icons-react`. وداخل الأزرار والشارات، ميّز الأيقونات الأمامية أو الخلفية بالسمة `data-icon="inline-start"` أو `data-icon="inline-end"` لضبط المسافات تلقائياً في RTL وLTR:

<!-- code 11 -->

### ٤. فئات CSS المنطقية فقط

اكتب `ms-` و`me-` و`ps-` و`pe-` و`start-` و`end-` و`border-s` و`rounded-e-*` و`text-start` بدلاً من الفئات الفيزيائية مثل `ml-` أو `right-` أو `text-left`. راجع [التنسيق والسمات](/docs/styling) للجدول الكامل.

### ٥. تخصيص مكون واحد محلياً

لا تعدّل الملفات داخل `node_modules/@bonyad/ui` أبداً. إذا احتاج تطبيق معيّن بنية مخصصة لمكون ما، انسخه إلى مشروعك باستخدام shadcn CLI مع إعداد Bonyad الجاهز (`@bonyad/ui/configs/components.json` بنمط `base-vega` و`rtl: true` وأيقونات `tabler`):

<!-- code 12 -->

ثم عدّل نسختك المحلية مع الاستمرار في استيراد بقية المكونات من `@bonyad/ui/<name>`.

## أخطاء شائعة

- **الاستيراد المباشر من `@bonyad/ui`:** لا يوجد مدخل جذري لحزمة `@bonyad/ui`. استورد دائماً من `@bonyad/ui/<name>` (مثل `@bonyad/ui/button`).
- **استيراد `tailwindcss` مرتين:** يحتوي `@bonyad/ui/styles.css` بالفعل على `@import "tailwindcss"`. إزالة أي `@import "tailwindcss"` مكرر تمنع فساد ترتيب الفئات وتجاوزات السمة.
- **عدم تطابق `dir` مع `DirectionProvider` أو غياب `LocaleProvider`:** القيمة الافتراضية لخاصية `direction` في `DirectionProvider` هي `"ltr"`، وهي تتحكم في التخطيط وأسهم لوحة المفاتيح فقط. إذا ضبطت `<html dir="rtl">` من دون `<DirectionProvider direction="rtl">`، فستُفتح القوائم والألواح الجانبية والتقاويم من الجهة الخاطئة. ولتبديل النصوص المدمجة والأرقام والعملة والتقويم إلى الفارسية أو أي لغة أخرى، أضف `LocaleProvider` بجانبه.
- **استخدام `asChild`:** يتجاهل Base UI خاصية `asChild` أو يرمي خطأً عليها. استخدم `render={<... />}` بدلاً منها.
- **استخدام `lucide-react` أو `cva` أو `clsx` أو `tailwind-merge`:** التزم بـ `@tabler/icons-react` وبـ `cn` / `tv` من `tailwind-variants`.
- **استخدام ألوان hex أو ألوان لوحة خام (`text-emerald-600`):** عبّر عن الحالة عبر خاصية `color` في [`Badge`](/docs/ui/badge) (`success`، `warning`، `info`، `destructive`)، واستخدم الرموز الدلالية مثل `bg-card` و`text-muted-foreground`.

## الخطوات التالية

- تعرّف على كيفية عمل الرموز والخطوط والوضع الداكن والفئات المنطقية في [التنسيق والسمات](/docs/styling).
- استكشف إعداد اللغات وحقول التاريخ والأرقام والمبالغ والأدوات الفارسية في [اللغات والاتجاه](/docs/persian).
- راجع ممارسات WCAG 2.2 AA وأنماط لوحة المفاتيح في [إتاحة الوصول](/docs/accessibility).
- تبني لوحة تحكم كاملة تعتمد على البيانات؟ انتقل إلى [بناء لوحة تحكم](/docs/panel).
- تصفّح مراجع المكونات بدءاً من [Button](/docs/ui/button) و[Field](/docs/ui/field) و[Date Picker](/docs/ui/date-picker).
