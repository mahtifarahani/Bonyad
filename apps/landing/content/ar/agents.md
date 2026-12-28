# المساعدون وخوادم MCP وCLI وSketch

يوفّر Bonyad توثيقه ووصفاته وأدوات توليد الهياكل وفحوصات القواعد مباشرةً لمساعدي البرمجة من مسار البناء نفسه الذي يغذّي صفحات المرجع. ويبقى كل شيء متزامناً مع الشيفرة المصدرية في `@bonyad/ui` و`@bonyad/ravand` و`apps/demo`.

## ربط خوادم MCP

يقدّم Bonyad خادمي [Model Context Protocol](https://modelcontextprotocol.io) للقراءة فقط، يغطي كل منهما حزمته الخاصة، ولا يُستورد أي منهما في تطبيقك:

- **`@bonyad/ui-mcp`**: يعلّم مساعد الذكاء الاصطناعي حزمة `@bonyad/ui` (البحث في المكونات بالإنجليزية أو الفارسية، والأمثلة، وتوثيق أدوات `locale`/`persian`/`theme`) ويفحص عمله (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`**: يعلّم مساعد الذكاء الاصطناعي حزمة `@bonyad/ravand` عبر وصفات مختبرة وتوقيعات TSDoc، كما يوفّر أداة `ravand` CLI (`ravand add` و`ravand check`) المفيدة مع الذكاء الاصطناعي أو بدونه.

تثبيت حزمة MCP وحده لا يفعل شيئاً حتى تُضاف إلى إعدادات MCP في مساعدك. يعمل تطبيقك من دون أي خادم MCP، ولا يحل خادم MCP محل `@bonyad/ui` أو `@bonyad/ravand` أبداً.

- **لموقع أو تطبيق** (`@bonyad/ui`): اضبط `@bonyad/ui-mcp`.
- **للوحة تحكم** (`@bonyad/ui` + `@bonyad/ravand`): اضبط **كلا** خادمي `@bonyad/ui-mcp` و`@bonyad/ravand-mcp` (لا تحتوي `@bonyad/ravand-mcp` على مكونات الواجهة).

لأداة Claude Code:

<!-- code 1 -->

لأدوات Cursor وWindsurf وCodex أو ملف `.mcp.json` (كلا الخادمين):

<!-- code 2 -->

إذا ثبّتّهما كاعتمادَي تطوير (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`)، شغّل الملفين التنفيذيين `bonyad-ui-mcp` و`bonyad-ravand-mcp` مباشرة. وداخل مستودع Bonyad الموحد نفسه، يشغّل `.mcp.json` الملفات المبنية (`packages/ui-mcp/dist/index.js` و`packages/ravand-mcp/dist/index.js`) بعد `pnpm build`.

### النقل عبر Streamable HTTP

تأتي كلتا الحزمتين أيضاً بخادمي Streamable HTTP عديمي الحالة للبيئات المستضافة أو المشتركة:

| الحزمة               | الملف التنفيذي           | المنفذ الافتراضي | نقطة النهاية وفحص الصحة        |
| -------------------- | ------------------------ | --------------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939`     | `MCP_PATH=/mcp`، `GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940`     | `MCP_PATH=/mcp`، `GET /health` |

يُحدّ حجم أجسام طلبات POST عند 1 MiB (رمز 413 للحمولات الأكبر و400 لبيانات JSON غير الصالحة). ولا يتضمن أي من خادمي HTTP مصادقة، لذا ضع TLS ومصادقة أمامهما عند إتاحتهما خارج localhost.

## أدوات `@bonyad/ui-mcp`

| الأداة                | ما تفعله                                                                                                                                                                                                                                                                                                                                     | أبرز المعاملات                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `ui_list_components` | تسرد المكونات حسب الفئة (مكونات shadcn الأصلية مقابل إضافات Bonyad) بالإضافة إلى أدوات `locale` و`persian` و`theme`                                                                                                                                                                                                                            | `kind` (`shadcn` \| `addition`)، `category`، `includeRules`                         |
| `ui_find_component`  | تبحث عن المكونات والأدوات المطابقة لوصف بالإنجليزية أو الفارسية (مع التطبيع والتجذير والمطابقة التقريبية)                                                                                                                                                                                                                                      | `need` أو `needs[]` (١–١٠)، `limit`                                                 |
| `ui_get_component`   | تعيد مسار الاستيراد، والتصديرات، وأنماط `tv`، وأجزاء `data-slot`، والخصائص، والأمثلة؛ وتتعرف أيضاً على `locale` و`persian` وأسماء الدوال المساعدة (مثل `formatMoney`) و`theme`                                                                                                                                                                  | `name` أو `names[]` (١–١٠)، `detail` (`compact` \| `examples` \| `full`)، `example` |
| `ui_doctor`          | تدقّق مجلد تطبيق للتحقق من الاعتمادات، وملف الأنماط، وتطابق `<html dir>` و`<html lang>` مع `DirectionProvider`/`LocaleProvider`/`RavandProvider`، والاستيرادات الفرعية، و`render` في UI SDK مقابل `asChild`، وأيقونات Tabler، و`tailwind-variants`، والفئات المنطقية لـ RTL، ورموز السمة، والأزرار ذات الأيقونة فقط بلا اسم، وملفات shadcn المنسوخة | `appDir` (مسار مطلق)، و`files[]` اختيارياً                                           |

## أدوات `@bonyad/ravand-mcp`

| الأداة                   | ما تفعله                                                                                                                                  | أبرز المعاملات                                                                                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ravand_find`           | بحث مرتّب في الوصفات والتصديرات وربط النماذج و`staticData` للمسارات بالإنجليزية أو الفارسية مع تلميحات للأداة التالية                        | `query`، `limit` (افتراضي `8`)                                                                                                                                                                   |
| `ravand_list_recipes`   | تسرد جميع وصفات العرض العاملة مع عدد ملفاتها                                                                                              | `includeRules`                                                                                                                                                                                   |
| `ravand_get_recipe`     | تعيد ملفات العرض الحقيقية والملاحظات لوصفة معينة (`setup`، `offset-list`، `bulk-and-row-actions`، `cursor-list`، `form`، `tabs`، `denied`) | `slug`، وفلتر اختياري `files[]` لجزء من مسار الملف                                                                                                                                               |
| `ravand_get_page_ideas` | تعيد أفكار تخطيط من لوحات تحكم حقيقية (لوحة متابعة، تقرير، قائمة، تفاصيل، طابور عمل، لوح مهام، إعدادات، هاتف): خيارات لا قوالب             | `page` (اتركه للحصول على الأسئلة الأولية وأنواع الصفحات)                                                                                                                                           |
| `ravand_get_api`        | تعيد توقيعات TSDoc والأمثلة للتصديرات، أو فهرس وحدة مختصر (`table`، `form`، …)، أو `fields` / `field.<Name>`، أو `staticData`              | `name` أو `names[]` (١–١٠)، `includeTypes`                                                                                                                                                       |
| `ravand_scaffold`       | تولّد ملفات وحدة الميزة وملاحظات الدمج اللاحقة من دون الكتابة على القرص                                                                      | `feature`، `kinds[]` (`list`، `form`، `dialog`، `tabs`)، `title`، `itemTitle`، `layout`، `client`، `locale` (أي وسم BCP 47 مثل `fa-IR`، `en-US`، `de-DE`، `ar-EG`)، `routing` (`file` \| `code`) |
| `ravand_check`          | تشغّل قواعد بنية Ravand على تطبيق أو مسارات محددة تحت `src/`                                                                               | `appDir` (مسار مطلق)، و`files[]` اختيارياً                                                                                                                                                        |

كل أداة في كلا الخادمين مخصصة للقراءة فقط (`readOnlyHint: true`)، ويضم كلا الخادمين `instructions` مدمجة ليَعرف المساعد متى يستدعي كل أداة.

## سطر أوامر `ravand`

توفّر `@bonyad/ravand-mcp` أيضاً أداة `ravand` CLI للمطورين ومسارات CI، وتعمل بشيفرة التوليد والفحص نفسها التي تستخدمها أدوات MCP:

<!-- code 3 -->

### خيارات `ravand add`

يكتب أمر `ravand add <list|form|dialog|tabs>... <Feature>` تحت `src/` افتراضياً، ويرفض استبدال الملفات القائمة ما لم يُمرَّر `--force`، ويطبع خطوات الدمج المتبقية (مثل استبدال الأنواع المؤقتة).

تأخذ الميزة لغتها ونوع مساراتها وتخطيطها من اللوحة. وما دامت اللوحة تحتفظ بالملفات التي كتبها `ravand add panel`، يسجّل الأمر الصلاحيات ويمنحها أيضًا (`modules/Panel/auth.ts`)، ويضيف المسارات البرمجية إلى `router.ts`، ويكتب بيانات تجريبية (`mocks/handlers/`)، ويذكر ما غيّره. وإذا غيّرت شكل الملف، يطبع الأسطر المطلوب لصقها بدلًا من ذلك:

| الخيار                   | الافتراضي                                                                | الغرض                                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | اسم الميزة                                                              | عنوان القائمة والقائمة الجانبية والقسم                                                                                                                     |
| `--item-title <text>`    | الاسم المفرد للميزة                                                      | عنوان الكيان المفرد لشاشات الإنشاء والتعديل والتفاصيل                                                                                                       |
| `--layout <id>`          | من اللوحة، وإلا `(app)`                                                  | مجلد مسار التخطيط المحمي أو معرّف المسار الأب                                                                                                                |
| `--client <import>`      | `@/modules/API/client`                                                  | وحدة عميل HTTP التي تصدّر `request` و`toSearchParams`                                                                                                       |
| `--locale <bcp47>`       | `en-US` (أو `fa-IR` إذا احتوى `--title`/`--item-title` على أحرف فارسية) | وسم لغة BCP 47 (`fa-IR`، `en-US`، `de-DE`، `ar-EG`؛ وتعمل الصيغ المختصرة `fa`/`en`). يكتب `fa*` تسميات فارسية، وتكتب اللغات الأخرى تسميات إنجليزية لترجمتها |
| `--routing <file\|code>` | من اللوحة، وإلا `file`                                                   | مسارات ملفات تحت `src/routes/`، أو `modules/<Feature>/routes.tsx` للتوجيه البرمجي. يلزم فقط للوحة جديدة أو لتغيير الافتراضي                                 |
| `--dir <path>`           | `src`                                                                   | مجلد المصدر المستهدف                                                                                                                                       |
| `--dry-run`              | `false`                                                                 | طباعة الملفات المولّدة من دون كتابتها                                                                                                                       |
| `--force`                | `false`                                                                 | استبدال الملفات القائمة                                                                                                                                    |

في موجّه برمجي كتبته بنفسك، اضبط `trailingSlash: 'preserve'` في `createRouter` حتى يجتاز التحقق من أنواع روابط تبويب الفهرس. اللوحة المولّدة تحتويه.

### قواعد `ravand check`

يتخطى `ravand check [dir]` مجلدَي `mocks/` و`test/` وملفات الاختبار والقصص و`*.gen.ts`، ويفرض قواعد معمارية صارمة:

| القاعدة           | ما تفرضه                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | الاستيراد فقط من `@bonyad/ravand/{app,router,table,form,layouts,dialog,agent}` و`@bonyad/ui/<name>`                                                |
| `module-import`   | الاستيرادات بين الوحدات، ومن المجلدات المشتركة (`@/components`، `@/hooks`، `@/utils`)، ومن المسارات إلى الوحدات تستخدم `@/...`؛ وداخل الوحدة نسبية |
| `module-folder`   | كل ميزة وكل وحدة فرعية متداخلة تحت `modules/` هي مجلد بنمط PascalCase (`modules/<Feature>/modules/<Sub>/`)                                        |
| `route-file`      | لا تصدّر ملفات المسارات إلا `Route` (بلا خطافات أو مكونات أو دوال مساعدة)                                                                             |
| `page-name`       | الصفحة الرئيسية هي `modules/<Feature>/Page.tsx` (`<Feature>Page`)؛ والصفحات الفرعية في `modules/<Feature>/modules/<Sub>/Page.tsx`                 |
| `component-file`  | يوضع كل مكون في `components/<Name>/<Name>.tsx` مع ملف تصدير `index.ts` (خارج `components/ui` المنسوخ)                                             |
| `http-client`     | وحدها `modules/<Feature>/api.ts` (أو `api.ts` في وحدة فرعية) و`modules/API/` تستدعي عميل HTTP أو `fetch`                                          |
| `icons`           | لا استيراد من `lucide-react` (استخدم `@tabler/icons-react`)                                                                                        |
| `class-utils`     | لا `cva` ولا `clsx` ولا `tailwind-merge` ولا `@/lib/utils` خارج `components/ui` المنسوخ                                                               |
| `escape-reason`   | يجب أن تتضمن الاستثناءات المقصودة سبباً واضحاً                                                                                                       |

لتوثيق استثناء مقصود، أضف تعليقاً في السطر السابق (أو في السطر نفسه):

<!-- code 4 -->

يسكت `ravand check` عن ذلك السطر ويبلغ عن العدد الإجمالي للاستثناءات لتراجعها الفرق مع مرور الوقت.

## الملفات المضمنة داخل الحزم

حتى من دون MCP، يستطيع المساعد الذي يعمل داخل تطبيقك قراءة التوثيق المضمّن داخل `node_modules`:

- **`AGENTS.md`**: مقاطع إرشادات موجزة في `node_modules/@bonyad/ui/AGENTS.md` و`node_modules/@bonyad/ravand/AGENTS.md` جاهزة للنسخ أو الإشارة إليها من ملف `AGENTS.md` في مشروعك.
- **ملف `llms.txt` وتوثيق Markdown في الحزم**: `@bonyad/ui/llms.txt` و`@bonyad/ui/llms-full.txt` و`@bonyad/ui/docs/*`، والتصديرات المقابلة في `@bonyad/ravand` (`dist/llms.txt` و`dist/docs/fields.md` و`dist/docs/staticData.md` و`dist/docs/recipes/*.md`).
- **المهارات (Skills)**: تعريفات مهارات TanStack Intent تحت `packages/ui/skills/` (`ui-setup`، `ui-components`، `ui-theme`) و`packages/ravand/skills/` (`ravand-setup`، `ravand-routes`، `ravand-list-page`، `ravand-form`، `ravand-dialogs`، `ravand-hotkeys`).

## Sketch

أداة Sketch (`apps/sketch`) هي أداة نماذج أولية بالمحادثة لشاشات لوحات التحكم مضمّنة في مستودع Bonyad. يصف مدير المنتج أو المصمم شاشة بالفارسية، فيبني المساعد نموذجاً أولياً تفاعلياً حقيقياً ببيانات تجريبية ويعرض معاينة حية بجانب المحادثة. ويمكن لأصحاب المصلحة الإشارة إلى العناصر المعروضة وترك تعليقات وتعديل النصوص في مكانها والتنقل بين الإصدارات والاعتماد، ما يكتب ملف `summary.md` واضحاً بالمواصفات المتفق عليها.

**الإسناد**: تعتمد أداة Sketch على Sketch من Vigen وMahdi ([47vigen.com](https://47vigen.com))، وهي منشورة برخصة MIT مع حفظ الإسناد (راجع `apps/sketch/LICENSE` و`apps/sketch/NOTICE` اللذين يوثّقان أيضاً المكونات المكيّفة من `vercel-labs/fx0` و`dyad` و`react-grab` و`shadcn` و`motion-primitives`).

### كيف تستخدم Sketch حزم Bonyad

- **لوحات Ravand حقيقية**: يشغّل إطار المعاينة (`apps/sketch/preview/mini-panel.tsx`) تطبيق TanStack Router مع `RavandProvider` و`guard()` و`MainLayout`. وتكتب كل محادثة عرضاً تحت `apps/sketch/demos/<chat>/` يتضمن `example.tsx` ومجلد `files/` (`routes.tsx` و`modules/<Feature>/...` و`mock-api.ts`).
- **مساعد مدعوم بـ MCP**: تتصل كل جلسة بكلا خادمي MCP (`bonyad-ui` و`bonyad-ravand`) وتستطيع فحص `apps/demo/src` و`packages/ui/src` و`packages/ravand/src` و`docs/`.
- **فحوصات آلية عند كل تعديل**: تفحص Sketch الملفات المولّدة (`apps/sketch/server/lint/`) للتحقق من الاستيرادات الفرعية، وأيقونات Tabler الصالحة، ورموز السمة، والفئات المنطقية لـ RTL، والنصوص الفارسية، وقواعد `ravand check`، وتتحقق من المعاينة الحية داخل Chromium بلا واجهة.

### تشغيل Sketch محلياً

من جذر مستودع Bonyad:

<!-- code 5 -->

اضبط `AGENT_BASE_URL` و`AGENT_API_KEY` و`AGENT_MODEL` (أي نقطة نهاية متوافقة مع Anthropic) في `apps/sketch/.env.local`. وتشمل الإعدادات الاختيارية `AGENT_EFFORT` (`low`، `medium`، `high`، `xhigh`، `max`) و`FIGMA_TOKEN`. ثم شغّل التطبيق:

<!-- code 6 -->

تستمع واجهة المحادثة وAPI على `http://localhost:6010` وخادم المعاينة الحية على `http://localhost:6011`. وتُخزَّن المحادثات واللقطات وحالة المساعد تحت `apps/sketch/.sketch/`.

لتشغيل Sketch في Docker (شاملاً Chromium وخادمي MCP المبنيين) على المنفذ `4222` (والمعاينة على `4223`):

<!-- code 7 -->

## أدلة ذات صلة

- ابدأ تطبيق واجهة جديداً في [ابنِ شاشتك الأولى](/docs/start).
- اربط التوجيه والمصادقة والتخطيطات في Ravand عبر [ابنِ لوحة تحكم](/docs/panel).
- اتّبع خطة اعتماد تدريجية في [اعتماد Bonyad عبر عدة فرق](/docs/adoption).
