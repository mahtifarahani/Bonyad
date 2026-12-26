# النماذج والنوافذ

يربط `@bonyad/ravand/form` كل حقل إدخال في `@bonyad/ui` بحزمة TanStack Form (`useAppForm`)، بينما يقدّم `@bonyad/ravand/dialog` نوافذ أمرية وتأكيدات ونوافذ نماذج متجاوبة.

تبقى الصفحات والنماذج منفصلة تماماً: اكتب مكون النموذج مرة واحدة ثم اعرضه إما داخل مسار يستخدم [`PageLayout`](/docs/panel) وإما داخل `FormDialog`.

## تعريف المخطط والقيم الافتراضية للنموذج

احتفظ بمخطط التحقق Zod ونوع قيم النموذج والقيم الفارغة الافتراضية ومحول البيانات من الخادم إلى النموذج معاً في `schemas.ts`:

<!-- code 1 -->

لاحظ أن `MoneyInput` و`NumberInput` يخزّنان `number | undefined` (القيمة `undefined` عند الفراغ)، بحيث تسمح حالة النموذج بحقول رقمية فارغة قبل التحقق، بينما تنتج `orderFormSchema.parse(value)` أرقاماً مطبّعة بدقة عند الإرسال.

## بناء مكون نموذج قابل لإعادة الاستخدام

استخدم `useAppForm` و`<Form form={form}>` و`<form.AppField>` و`<FormActions>` و`<form.SubmitButton />` من `@bonyad/ravand/form`. ولا تربط حقول `@bonyad/ui` بـ TanStack Form يدوياً أبداً.

<!-- code 2 -->

كيف تعمل الأجزاء معاً:

- **مؤشرات الحقول المطلوبة:** تفحص الحقول مخطط Zod (`validators.onChange` وإلا فـ `onSubmit`) وتميّز تسميات الحقول المطلوبة تلقائياً (مرّر `required` صراحةً للتجاوز، مثل مربع `Checkbox` مطلوب).
- **عرض أخطاء التحقق:** تظهر الأخطاء بعد التفاعل مع الحقل أو عند إرسال النموذج.
- **التغييرات غير المحفوظة:** يفتح `useLeaveGuard(form)` نافذة تأكيد `AlertDialog` عند التنقل عبر الموجّه، ويُفعّل تنبيه `beforeunload` في المتصفح ما دام النموذج معدَّلاً (ويتوقف أثناء الإرسال وبعد نجاحه).
- **الحقول المعتمدة على غيرها:** استخدم `listeners` في TanStack Form لمسح القيم التابعة، و`form.Subscribe` لإظهار الحقول شرطياً.
- **زر الإرسال:** يعرض `form.SubmitButton` مؤشر تحميل و`aria-busy` أثناء الإرسال، ويبقى مرتبطاً بمكون `<Form>` الحاوي له عبر معرّف النموذج، حتى عندما ينقله `FormActions` إلى تذييل نافذة منبثقة.

## حقول النماذج المتوفرة

يعرض كل حقل بنية `Field` من shadcn (`FieldLabel`، عنصر التحكم، `FieldDescription`، `FieldError`)، ويقبل `label` و`description` و`required`، ويمرّر بقية الخصائص إلى مكون `@bonyad/ui` المقابل:

| الحقل                   | مكون `@bonyad/ui`              | القيمة المخزَّنة                        | أبرز الخصائص الإضافية                             |
| ----------------------- | ------------------------------ | ------------------------------------- | ------------------------------------------------ |
| `field.Input`           | `@bonyad/ui/input`             | `string`                              | جميع خصائص `Input`                               |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                              | جميع خصائص `Textarea`                            |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                              | جميع خصائص `PasswordInput`                       |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                 | `grouping`، `decimal`، `min`، `max`، `step`      |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                 | `unit`، `min`، `max`، `step`                     |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                 | `options`، `placeholder`، `disabled`             |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                 | `options`، `placeholder`                         |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`     | `options`، `multiple`، `placeholder`، `disabled` |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                 | `query`، `getLabel`، `getValue`، `initialLabel`  |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                             | مرّر `required` لمربعات الموافقة                  |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                 | `options`، `disabled`، `orientation`             |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                             | جميع خصائص `Switch`                              |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                              | `min`، `max`، `step`، `disabled`، `format`       |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` أو `''`) | تقويم اللغة (جلالي في `fa-IR`، ميلادي لغيرها)      |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`          | نطاق باللغة (جلالي في `fa-IR`، ميلادي لغيرها)      |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string` (أرقام لاتينية)               | `length`، `disabled`                             |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                              | `dropTitle`، `accept`، `multiple`                |

في `Select` و`NativeSelect` و`Combobox` و`RadioGroup`، تكون `options` من نوع `Record<string, string>` تربط القيم بالتسميات.

### الخيارات المبحوثة من الخادم (`AsyncCombobox`)

استخدم `field.AsyncCombobox` عندما تأتي الخيارات من نقطة نهاية بحث. يُؤخّر البحث أثناء الكتابة بمقدار ٣٠٠ مللي ثانية، وتبقى الخيارات السابقة ظاهرة أثناء الجلب:

<!-- code 3 -->

مرّر `initialLabel` في نماذج التعديل حتى يعرض المعرّف الحالي تسميته قبل أن يبدأ المستخدم بالبحث. راجع [مرجع حقول النماذج](/docs/ravand/fields) لجميع الخصائص.

## حقول المصفوفات والنماذج الفرعية المقسّمة

افصل الأقسام المتكررة باستخدام `withForm` وخيار `mode="array"` في TanStack Form:

<!-- code 4 -->

## أخطاء الخادم وإشعارات عمليات التعديل

لا تضع `save.mutateAsync(...)` داخل `try/catch` ولا تستدعِ `toast.success` داخل `onSubmit`:

1. عند النجاح، يقرأ `createQueryClient` خاصيتي `meta.successMessage` و`meta.invalidates` في التعديل لعرض الإشعار وتحديث الاستعلامات.
2. عند الفشل، يلتقط `<Form>` رفض الطلب، ويستدعي `markErrorHandled(error)` (لمنع تكرار الإشعار من `createQueryClient`)، ويمرّر الخطأ إلى `ErrorsAdapter` لديك:
   - إذا أرجعت `errors.toFieldErrors(error)` خريطة أخطاء (مثل `{ 'items[0].qty': 'موجودی کافی نیست' }`)، تُعرض كل رسالة مباشرة على حقلها المقابل وتختفي عند تعديله.
   - وإلا، تُعرض `errors.toMessage(error)` داخل مكون `Alert` تدميري في أعلى النموذج.

## حقول النماذج المخصصة

ابنِ الحقول الخاصة بمشروعك باستخدام `useFieldProps()` و`@bonyad/ui/field`، ثم سجّلها مرة واحدة عبر `ravandForm.extendForm`:

<!-- code 5 -->

<!-- code 6 -->

## إعادة استخدام النموذج في صفحة وفي نافذة منبثقة

لأن `OrderForm` لا يعرض إلا النموذج نفسه، يغلّفه مسار الصفحة داخل `PageLayout` بينما تغلّف النافذة المنبثقة المكون نفسه تماماً داخل `FormDialog`:

<!-- code 7 -->

<!-- code 8 -->

افتحها من أي زر أو معالج حدث باستخدام `showModal`:

<!-- code 9 -->

يعرض `FormDialog` مكون `@bonyad/ui/dialog` على سطح المكتب ومكون `@bonyad/ui/drawer` على الهاتف. ويضيف زر إلغاء تلقائياً في التذييل وينقل `<FormActions>` إلى ذلك التذييل، لذا اترك `onCancel` عند عرض النموذج داخل `FormDialog`. وكل استدعاء لـ `showModal` ينشئ نسخة جديدة من النموذج بعد انتهاء حركة الإغلاق السابقة.

راجع [وصفة النموذج](/docs/recipes/form) لملفات الصفحة والنافذة الكاملة.

## التأكيدات والنوافذ المخصصة

### `ConfirmButton`

استخدم `ConfirmButton` عندما يجب أن يطلب الزر تأكيداً قبل تنفيذ عملية غير متزامنة. يعرض `AlertDialog` من shadcn، ويمنع الإغلاق أثناء تنفيذ `onConfirm`، ويعرض مؤشر تحميل، ويُظهر الأخطاء داخل النافذة (مع وسمها بأنها معالَجة كي لا يعرض `createQueryClient` إشعاراً مكرراً)، ثم يُغلق عند النجاح:

<!-- code 10 -->

مرّر `details` لعرض محتوى إضافي (مثل قائمة بالعناصر المحددة في الحذف الجماعي) أسفل الوصف.

### `showConfirm`

لطرح سؤال نعم/لا من شيفرة أمرية (مثل حارس تنقل أو معالج مخصص)، انتظر نتيجة `showConfirm(...)`:

<!-- code 11 -->

### النوافذ المخصصة باستخدام `modalDialogProps`

لأي مكون مخصص من shadcn مثل `Dialog` أو `AlertDialog` أو `Sheet` أو `Drawer` يُفتح عبر `showModal(Modal, props)`، مرّر `modalDialogProps(useModal())`. فهو يربط `open` و`onOpenChange` (`modal.hide()`) و`onOpenChangeComplete` (`modal.remove()`):

<!-- code 12 -->

استدعِ `modal.resolve(value)` قبل `modal.hide()` عندما يحتاج المستدعي إلى قيمة مُرجَعة من `await showModal(MyModal, props)`. راجع [مرجع Form](/docs/ravand/form) و[مرجع Dialog](/docs/ravand/dialog) للتوقيعات الكاملة.
