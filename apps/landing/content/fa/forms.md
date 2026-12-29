# فرم‌ها و دیالوگ‌ها

`@bonyad/ravand/form` همهٔ ورودی‌های `@bonyad/ui` را به TanStack Form وصل می‌کند (`useAppForm`) و `@bonyad/ravand/dialog` مودال‌های قابل فراخوانی، تأیید گرفتن و دیالوگ فرم واکنش‌گرا می‌دهد.

صفحه و فرم از هم جدا هستند: فرم را یک بار بنویسید و یا داخل روتی با [`PageLayout`](/docs/panel) یا داخل `FormDialog` نشانش دهید.

## اسکیما و مقدارهای پیش‌فرض

اسکیمای Zod، نوع مقدارهای فرم، پیش‌فرض خالی و تبدیل دادهٔ سرور به فرم را کنار هم در `schemas.ts` نگه دارید:

<!-- code 1 -->

`MoneyInput` و `NumberInput` مقدار `number | undefined` نگه می‌دارند (وقتی خالی‌اند `undefined`). پس فرم پیش از اعتبارسنجی فیلد عددی خالی را می‌پذیرد و هنگام ثبت، `orderFormSchema.parse(value)` عدد با نوع دقیق می‌دهد.

## ساخت فرمی که دوباره به کار می‌آید

از `useAppForm`، ‏`<Form form={form}>`، ‏`<form.AppField>`، ‏`<FormActions>` و `<form.SubmitButton />` در `@bonyad/ravand/form` استفاده کنید. ورودی‌های `@bonyad/ui` را هیچ‌وقت دستی به TanStack Form وصل نکنید.

<!-- code 2 -->

این بخش‌ها کنار هم این‌طور رفتار می‌کنند:

- **نشان اجباری:** فیلدها اسکیمای Zod را می‌خوانند (`validators.onChange` و اگر نبود `onSubmit`) و برچسب فیلد اجباری را خودشان علامت می‌زنند. برای تغییر، `required` را صریح بدهید؛ مثلاً روی `Checkbox` اجباری.
- **نمایش خطا:** خطا بعد از دست خوردن فیلد یا ثبت فرم دیده می‌شود.
- **تغییر ذخیره‌نشده:** ‏`useLeaveGuard(form)` هنگام جابه‌جایی در روتر یک `AlertDialog` تأیید باز می‌کند و تا وقتی فرم تغییر ذخیره‌نشده دارد، پیام `beforeunload` مرورگر را هم نشان می‌دهد (هنگام ثبت و بعد از ثبت موفق غیرفعال است).
- **فیلدهای وابسته:** با `listeners` در TanStack Form مقدار وابسته را پاک کنید و با `form.Subscribe` فیلد را شرطی نشان دهید.
- **دکمهٔ ثبت:** ‏`form.SubmitButton` هنگام ثبت نشانگر و `aria-busy` دارد و با شناسهٔ فرم به `<Form>` خودش وصل می‌ماند، حتی وقتی `FormActions` آن را به پایین دیالوگ می‌برد.

## فیلدهای موجود

هر فیلد ساختار `Field` در shadcn را دارد (`FieldLabel`، کنترل، `FieldDescription`، ‏`FieldError`)، ‏`label`، ‏`description` و `required` می‌گیرد و بقیهٔ پراپ‌ها را به کامپوننت `@bonyad/ui` خودش می‌دهد:

| فیلد                     | کامپوننت `@bonyad/ui`          | مقدار ذخیره‌شده                               | پراپ‌های مهم                                         |
| ------------------------ | ------------------------------ | -------------------------------------------- | --------------------------------------------------- |
| `field.Input`            | `@bonyad/ui/input`             | `string`                                     | همهٔ پراپ‌های `Input`                                 |
| `field.Textarea`         | `@bonyad/ui/textarea`          | `string`                                     | همهٔ پراپ‌های `Textarea`                              |
| `field.PasswordInput`    | `@bonyad/ui/password-input`    | `string`                                     | همهٔ پراپ‌های `PasswordInput`                         |
| `field.NumberInput`      | `@bonyad/ui/number-input`      | `number \| undefined`                        | `grouping`، ‏`decimal`، ‏`min`، ‏`max`، ‏`step`         |
| `field.MoneyInput`       | `@bonyad/ui/money-input`       | `number \| undefined`                        | `currency`، ‏`unit`، ‏`min`، ‏`max`، ‏`step`            |
| `field.Select`           | `@bonyad/ui/select`            | `string \| undefined`                        | `options`، ‏`placeholder`، ‏`disabled`                |
| `field.NativeSelect`     | `@bonyad/ui/native-select`     | `string \| undefined`                        | `options`، ‏`placeholder`                            |
| `field.Combobox`         | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`            | `options`، ‏`multiple`، ‏`placeholder`، ‏`disabled`    |
| `field.AsyncCombobox`    | `@bonyad/ui/combobox`          | `string \| undefined`                        | `query`، ‏`getLabel`، ‏`getValue`، ‏`initialLabel`     |
| `field.Autocomplete`     | `@bonyad/ui/autocomplete`      | `string` (هر متنی، نه فقط پیشنهادها)         | `items`، ‏`filter`، ‏`status`                         |
| `field.TokenInput`       | `@bonyad/ui/token-input`       | `string[]`                                   | `isInvalid`، همهٔ پراپ‌های `TokenInput`               |
| `field.Listbox`          | `@bonyad/ui/listbox`           | `string \| string[] \| undefined`            | `options`، ‏`multiple`، ‏`disabled`                   |
| `field.Checkbox`         | `@bonyad/ui/checkbox`          | `boolean`                                    | برای پذیرش شرایط، `required` بدهید                  |
| `field.RadioGroup`       | `@bonyad/ui/radio-group`       | `string \| undefined`                        | `options`، ‏`disabled`، ‏`orientation`                |
| `field.Rating`           | `@bonyad/ui/rating`            | `number \| null`                             | همهٔ پراپ‌های `Rating`                                |
| `field.SegmentedControl` | `@bonyad/ui/segmented-control` | `string \| undefined`                        | `options`، همهٔ پراپ‌های `SegmentedControl`           |
| `field.Switch`           | `@bonyad/ui/switch`            | `boolean`                                    | همهٔ پراپ‌های `Switch`                                |
| `field.Slider`           | `@bonyad/ui/slider`            | `number`                                     | `min`، ‏`max`، ‏`step`، ‏`disabled`، ‏`format`          |
| `field.DatePicker`       | `@bonyad/ui/date-picker`       | `string` (‏ISO به شکل `"yyyy-MM-dd"` یا `''`) | تقویم زبان (در `fa-IR` جلالی، در بقیه میلادی)         |
| `field.DateRangePicker`  | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`                 | بازه با تقویم زبان (در `fa-IR` جلالی، در بقیه میلادی) |
| `field.DateInput`        | `@bonyad/ui/date-input`        | `string` (‏ISO به شکل `"yyyy-MM-dd"` یا `''`) | تایپ بخش‌به‌بخش؛ `min`، ‏`max`                         |
| `field.TimeInput`        | `@bonyad/ui/time-input`        | `string` (‏`"HH:mm"` یا `''`)                 | ۱۲ یا ۲۴ ساعته به زبان پنل؛ `min`، ‏`max`            |
| `field.ColorPicker`      | `@bonyad/ui/color-picker`      | `string` (هگز `"#0ea5e9"`)                   | همهٔ پراپ‌های `ColorPicker`                           |
| `field.InputOTP`         | `@bonyad/ui/input-otp`         | `string` (رقم لاتین)                          | `length`، ‏`autoFocus`، ‏`onComplete`، ‏`disabled`     |
| `field.FileDropzone`     | `@bonyad/ui/file-dropzone`     | `File[]`                                     | `dropTitle`، ‏`accept`، ‏`multiple`                   |

در `Select`، ‏`NativeSelect`، ‏`Combobox`، ‏`Listbox`، ‏`RadioGroup` و `SegmentedControl`، ‏`options` هم یک `Record<string, string>` از مقدار به برچسب را می‌پذیرد و هم آرایه‌ای از `{ value, label, disabled? }`. برای شناسه‌های عددی (چون جاوااسکریپت کلیدهای عددی شیء را مرتب می‌کند) یا غیرفعال کردن یک گزینهٔ خاص از حالت آرایه‌ای استفاده کنید.

### گزینه‌هایی که از سرور جستجو می‌شوند (`AsyncCombobox`)

وقتی گزینه‌ها از یک API جستجو می‌آیند از `field.AsyncCombobox` استفاده کنید. تایپ ۳۰۰ میلی‌ثانیه تأخیر دارد و هنگام گرفتن داده، گزینه‌های قبلی می‌مانند:

<!-- code 3 -->

در فرم ویرایش `initialLabel` را بدهید تا پیش از جستجوی کاربر، برچسب شناسهٔ موجود دیده شود. همهٔ پراپ‌ها در [مرجع فیلدهای فرم](/docs/ravand/fields) است.

## فیلدهای آرایه‌ای و تکه کردن فرم

بخش‌های تکراری را با `withForm` و `mode="array"` در TanStack Form جدا کنید:

<!-- code 4 -->

## خطای سرور و پیام نتیجه

داخل `onSubmit` نه `save.mutateAsync(...)` را در `try/catch` بگذارید و نه `toast.success` صدا بزنید:

1. اگر موفق شود، `createQueryClient` مقدار `meta.successMessage` و `meta.invalidates` میوتیشن را می‌خواند، پیام را نشان می‌دهد و کوئری‌ها را تازه می‌کند.
2. اگر شکست بخورد، `<Form>` خطا را می‌گیرد، `markErrorHandled(error)` را صدا می‌زند (تا `createQueryClient` پیام تکراری ندهد) و خطا را به `ErrorsAdapter` شما می‌دهد:
   - اگر `errors.toFieldErrors(error)` یک نگاشت بدهد (مثلاً `{ 'items[0].qty': 'موجودی کافی نیست' }`)، هر پیام روی فیلد خودش می‌نشیند و با ویرایش پاک می‌شود.
   - در غیر این صورت `errors.toMessage(error)` در یک `Alert` قرمز بالای فرم نشان داده می‌شود.

## فیلدهای سفارشی

فیلد مخصوص پروژه را با `useFieldProps()` و `@bonyad/ui/field` بسازید و یک بار با `ravandForm.extendForm` ثبت کنید:

<!-- code 5 -->

<!-- code 6 -->

## یک فرم در صفحه و دیالوگ

چون `OrderForm` فقط خود فرم است، صفحه آن را داخل `PageLayout` و مودال همان کامپوننت را داخل `FormDialog` می‌گذارد:

<!-- code 7 -->

<!-- code 8 -->

آن را از هر دکمه یا رویدادی با `showModal` باز کنید:

<!-- code 9 -->

`FormDialog` در دسکتاپ `@bonyad/ui/dialog` و در موبایل `@bonyad/ui/drawer` است. خودش دکمهٔ انصراف را پایین می‌گذارد و `<FormActions>` را هم به همان‌جا می‌برد؛ پس داخل `FormDialog` به فرم `onCancel` ندهید. هر بار `showModal`، بعد از تمام شدن حرکت بسته شدن قبلی، یک فرم تازه می‌سازد.

فایل‌های کامل صفحه و دیالوگ در [نمونهٔ فرم](/docs/recipes/form) است.

## تأیید گرفتن و مودال سفارشی

### `ConfirmButton`

وقتی دکمه‌ای پیش از یک کار ناهمگام باید تأیید بگیرد، از `ConfirmButton` استفاده کنید. یک `AlertDialog` باز می‌کند، تا وقتی `onConfirm` در جریان است بسته نمی‌شود و نشانگر دارد، خطا را داخل همان دیالوگ نشان می‌دهد (و رسیدگی‌شده علامت می‌زند تا `createQueryClient` دوباره پیام ندهد) و بعد از موفقیت بسته می‌شود:

<!-- code 10 -->

برای محتوای بیشتر زیر توضیح (مثلاً فهرست موارد انتخاب‌شده در حذف گروهی)، `details` را بدهید.

### `showConfirm`

برای پرسیدن بله یا خیر از داخل کد (مثلاً گارد خروج یا یک رویداد)، منتظر `showConfirm(...)` بمانید:

<!-- code 11 -->

### مودال سفارشی با `modalDialogProps`

برای هر `Dialog`، ‏`AlertDialog`، ‏`Sheet` یا `Drawer` که با `showModal(Modal, props)` باز می‌شود، `modalDialogProps(useModal())` را روی آن بریزید. ‏`open`، ‏`onOpenChange` (‏`modal.hide()`) و `onOpenChangeComplete` (‏`modal.remove()`) را وصل می‌کند:

<!-- code 12 -->

اگر صدازننده از `await showModal(MyModal, props)` مقدار برگشتی می‌خواهد، پیش از `modal.hide()`، ‏`modal.resolve(value)` را صدا بزنید. امضای کامل در [مرجع Form](/docs/ravand/form) و [مرجع Dialog](/docs/ravand/dialog) است.
