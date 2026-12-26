# 语言与方向

`@bonyad/ui` 和 `@bonyad/ravand` 支持任意语言，无论从右到左还是从左到右。**阅读方向与语言相互独立：** `DirectionProvider` 仅控制布局与方向键方向，而 `LocaleProvider` 控制内置组件文案、数字、日历与货币。

跨语言的数据原则始终一致：**展示层**按使用者的语言习惯做本地化，而**数据层**始终保持对程序友好的格式（`number`、ISO `"yyyy-MM-dd"` 字符串、`Date` 和 `File[]`）。

未挂载任何 Provider 时，默认使用英语（`en-US`，LTR）。内置英语与波斯语文案，并为波斯语提供专项支持（波斯历、数字转文字、内置 YekanBakh 字体）。其他任意语言只需结合 `Intl` 格式化与自定义的 `strings` 词典即可运行。

## 将语言与方向分离

### `DirectionProvider`

使用 `@bonyad/ui/direction` 提供的 [`DirectionProvider`](/docs/ui/direction) 包裹应用，并使其 `direction` prop 与 `<html dir>` 保持同步：

<!-- code 1 -->

`DirectionProvider` 用于设置 Base UI 的阅读方向，并让方向敏感组件（如 [`Calendar`](/docs/ui/calendar)、[`Carousel`](/docs/ui/carousel)、[`Sidebar`](/docs/ui/sidebar)、[`Sheet`](/docs/ui/sheet) 和 [`Toaster`](/docs/ui/sonner)）保持一致：

- **[`Calendar`](/docs/ui/calendar)：** 将键盘方向键映射到当前阅读方向（在 RTL 下，`ArrowLeft` 前进至下一天）。
- **[`Carousel`](/docs/ui/carousel)：** 自动配置滚动方向、方向键和箭头图标朝向。
- **[`Sidebar`](/docs/ui/sidebar) 与 [`Sheet`](/docs/ui/sheet)：** 默认将 `Sidebar` 放在行内起始侧（RTL 在右侧，LTR 在左侧），将 `Sheet` 放在行内结束侧。

`DirectionProvider` 不会改变文案、数字、货币或日历。其 `direction` prop 默认值为 `"ltr"`。

### `LocaleProvider` 与 `useLocale`

使用 `@bonyad/ui/locale` 提供的 `LocaleProvider` 包裹应用，设置 BCP 47 格式的 `locale`、可选的 ISO 4217 `currency` 以及可选的 `strings`（`Partial<UiStrings>`），并保持 `<html lang>` 与 `locale` 一致：

<!-- code 2 -->

对于其他任意语言，数字、分隔符、月份名、每周第一天和货币符号都来自 `Intl`。只需通过 `strings` 传入内置组件标签的翻译（未提供的键会回退到英语）：

<!-- code 3 -->

当页面中的某个局部区域需要不同语言或货币时，可以嵌套另一个 `LocaleProvider`。在组件内部调用 `useLocale()`，即可按照与 Bonyad 输入控件完全一致的规则格式化数值：

<!-- code 4 -->

### 在 Ravand 后台中使用（`RavandProvider`）

`RavandProvider` 会为你同时挂载 `DirectionProvider` 和 `LocaleProvider`。它默认采用 `locale="en-US"` 与 `dir={localeDirection(locale)}`（`"ltr"`）：

<!-- code 5 -->

### 运行时切换语言

使用 `@bonyad/ui/lib/locale` 中的 `localeDirection(locale)` 根据 BCP 47 语言标签推导出 `'rtl'` 或 `'ltr'`，然后同步更新 `document.documentElement.lang`、`document.documentElement.dir`、`DirectionProvider` 和 `LocaleProvider`：

<!-- code 6 -->

设置 `lang` 会切换按文字体系匹配的字体栈，并告知辅助技术应采用哪种朗读语音；而 `dir` 与 `DirectionProvider` 会翻转布局和浮层定位。在 RTL 页面中遇到天然从左到右的值（邮箱、手机号、API 密钥、SKU）时，直接在对应输入框或文本元素上设置 `dir="ltr"`。

### 通过语言标签指定数字系统或日历

使用 BCP 47 Unicode 扩展，可以在不更换语言的情况下选择其他日历（`ca`）或数字系统（`nu`）：

<!-- code 7 -->

### 内置 UI 文案（`@bonyad/ui/lib/ui-strings`）

`@bonyad/ui/lib/ui-strings` 导出 `UiStrings`、`enUiStrings`、`faUiStrings`、`UiStringsContext` 和 `useUiStrings()`。`LocaleProvider` 会对 `fa-*` 语言选用 `faUiStrings`，其他语言选用 `enUiStrings`，并将你传入的 `strings` 覆盖项合并到其上。

### 按文字体系区分字体

`theme.css` 会根据 `lang`（绝不根据 `dir`），为阿拉伯文字体系语言（`fa`、`ar`、`ur`、`ckb`、`ps`、`sd`、`ug`）分配 `--ui-font-fa`（YekanBakh），为其余所有语言分配 `--ui-font-en`（Inter / 系统字体）。对于这两套字体栈之外的文字体系（如日语），请在导入 `@bonyad/ui/styles.css` 之后直接针对 `:lang(...)` 设置：

<!-- code 8 -->

### 已知限制

- **翻译范围：** `@bonyad/ui` 和 `@bonyad/ravand` 仅内置英语与波斯语文案。其他语言需自行传入 `strings`（在 Ravand 中还有 `uiStrings`），未提供的键将回退到英语。
- **日历类型：** `DatePicker` 和 `DateRangePicker` 支持渲染波斯历（`persian`）或公历月视图网格。没有内置网格的日历（例如伊斯兰历或希伯来历）会回退到公历，以确保选择器视图与格式化后的日期文本一致。

## 语言感知组件

`@bonyad/ui` 附带了一组按 shadcn 风格编写的语言感知扩展组件，与基础组件平级导出。

| 组件                                            | 导入路径                       | 值契约                                              |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | Provider / Hook                                     |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                        |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`           |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date`（标准 DayPicker 的 `selected` / `onSelect`） |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                    |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                    |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                    |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string`（标准 `value` / `onChange`）               |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                            |

所有扩展输入组件都遵循统一契约：

- **受控或非受控：** 使用 `value` / `defaultValue` / `onValueChange`（`PasswordInput` 除外，它使用标准 `<input>` 的 `value` / `defaultValue` / `onChange`）。
- **属性转发到可聚焦元素：** `id`（配合 `FieldLabel htmlFor`）、`name`、`aria-invalid`、`onBlur` 和 `disabled` 的用法与 [`Field`](/docs/ui/field) 内的原生输入框完全一致。
- **Schema 优先校验：** 组件本身不强制执行最小/最大值范围、文件大小限制或必填报错等业务规则，请将这些规则放在表单 Schema 中（例如 Zod）。

### `DatePicker` 与 `DateRangePicker`

两个日期选择器都会跟随 `LocaleProvider` 切换日历、月份名称、星期名称、数字和每周起始日（`fa-IR` 为 `۱۰ آذر ۱۴۰۵`，`en-US` 为 `Dec 1, 2026`，`de-DE` 为 `1. Dez. 2026`）。无论使用哪种语言，`value` 和 `onValueChange` 始终采用不受时区影响的 ISO 日期字符串（`"2026-12-01"`）或 `null`（日期范围则为 `{ from, to? }`）。

- `placeholder` 默认取自当前生效的 `UiStrings`（`Pick a date` / `'انتخاب تاریخ'`；`Pick a date range` / `'انتخاب بازهٔ تاریخ'`）。
- `DateRangePicker` 在桌面端并排显示两个月，移动端显示一个月，`rangeSeparator` 默认为 `' – '`（波斯语为 `' تا '`）。
- `calendarProps` 可透传任意日历属性（如 `disabled={{ after: new Date() }}` 或 `captionLayout="dropdown"`）。
- 打开弹出层后，焦点会直接落在已选日期（或今天）上。

<!-- code 9 -->

### `NumberInput`、`NumberStepper` 与 `useNumberInput`

基于 [raqam](https://github.com/47vigen/raqam) 的 `useNumberField` 构建，并使用 shadcn 的 `Input`（`NumberStepper` 则使用 `InputGroup`）渲染。它们在任意语言环境下都支持输入波斯数字（`۰–۹`）、阿拉伯数字（`٠–٩`）和拉丁数字（`0–9`），按 `LocaleProvider`（或单个输入框的 `locale` 覆盖项）显示数字与分隔符，并输出 JavaScript `number`（为空时为 `null`）。

- `grouping`：输入时自动插入千分位分隔符（`en-US` 为 `1,250,000`，`de-DE` 为 `1.250.000`，`fa-IR` 为 `۱٬۲۵۰٬۰۰۰`）并保持光标位置。
- `decimal`：允许输入小数，并将 `inputMode` 从 `'numeric'` 切换为 `'decimal'`。
- `min`、`max`、`step`：按 ArrowUp / ArrowDown 按 `step` 增减（按住 Shift 为 ×10）并在边界处停止；手动输入越界值时在失焦时自动钳制。
- 同时导出 `useNumberInput`，便于你在自定义 `<input>` 封装中复用完全一致的行为。

<!-- code 10 -->

### `MoneyInput`

在 [`InputGroup`](/docs/ui/input-group) 中封装了开启 `grouping` 的 `useNumberInput`，并在行内结束侧附加货币单位。

- `unit` 默认取自 `LocaleProvider` 所设 `currency` 的符号（如 `EUR` 为 `€`，`USD` 为 `$`）；在波斯语且未设置 `currency` 时默认为 `'تومان'`；两者均未设置时不显示。你也可以传入自定义文本或 `React.ReactNode` 作为 `unit`。
- 带小数位（分）的货币会自动开启 `decimal`（传入 `decimal={false}` 可关闭）。

<!-- code 11 -->

### `PasswordInput`

一个包含 `dir="ltr"` 密码 `<input>` 的 [`InputGroup`](/docs/ui/input-group)，行内结束侧带有支持 `aria-pressed` 的显示/隐藏切换按钮。

- `toggleLabel` 可覆盖切换按钮的无障碍标签（默认为 `UiStrings['Show password']`）。
- 使用标准 `<input>` 属性（`value`、`defaultValue`、`onChange`、`autoComplete`）。

### `FileDropzone`

基于 [`Empty`](/docs/ui/empty) 和 [`Item`](/docs/ui/item) 构建的拖拽上传区域与已选文件列表。原生文件输入框保持隐藏（`tabIndex={-1}`、`aria-hidden`），同时将 `id` 绑定到可通过键盘聚焦的触发按钮上。

- `value` / `defaultValue` / `onValueChange`：`File[]`
- `accept`、`multiple`（默认为 `false`）、`disabled`
- 默认文案（`title`、`description`、`buttonLabel`、`removeLabel`）来自 `LocaleProvider` 的 `UiStrings`，文件大小通过当前语言环境的 `Intl.NumberFormat` 格式化（`en-US` 为 `12 kB`，`fa-IR` 为 `۱۲ کیلوبایت`）。

## 语言格式化辅助函数（`@bonyad/ui/lib/locale`）

在 React 组件内优先使用 `@bonyad/ui/locale` 的 `useLocale()`。在 React 之外（图表、服务端、测试）则从 `@bonyad/ui/lib/locale` 导入：

| 函数               | 签名                                                                              | 输出示例                                                                            |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **为什么需要 `parseISODate` / `toISODate`：** JavaScript 的 `new Date('2026-12-01')` 会将纯日期字符串按 UTC 零点解析，在负 UTC 偏移时区中可能会向前回退一天。`formatDate`、`DatePicker`、`DateRangePicker`、`parseISODate` 和 `toISODate` 始终按本地时间解析 `yyyy-MM-dd`，因此日历选择绝不会发生一天偏移。

## 波斯语支持

波斯语享有内置文案（`faUiStrings` 与 `faRavandStrings`）、内置 YekanBakh 字体、波斯历月视图以及专属辅助函数。

### `JalaliCalendar`

基于 `@daypicker/persian` 封装 [`Calendar`](/docs/ui/calendar)：提供波斯语月份与星期名称、波斯数字（`numerals="arabext"`）、以周六为一周起始日，并默认设置 `dir="rtl"`。支持所有 `react-day-picker` 属性，输入和输出均为标准 JavaScript `Date` 实例。

<!-- code 12 -->

### 波斯语专属辅助函数（`@bonyad/ui/lib/persian`）

`@bonyad/ui/lib/persian` 适用于纯波斯语应用及波斯语特有工具（始终按 `fa-IR` 格式化，并提供 `numberToWords` 和 `parseJalaliDate`）：

| 函数              | 签名                                                                                | 输出示例                                                |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`@bonyad/ui/lib/persian` 同时重新导出了 `toLatinDigits`、`isISODate`、`toISODate` 和 `parseISODate`。

## 移动端布局与局部文案覆盖

当行为需要在 768 CSS 像素以下发生变化时，请使用 `useIsMobile`。它在首次渲染时返回 `false`，随后在 effect 中读取视口宽度。布局本身请使用响应式 CSS，以保证首屏绘制稳定。

嵌套一个传入 `strings` 的 `LocaleProvider`，即可在不改变外层语言环境的前提下覆盖单个组件或子树内的内置文案：

<!-- code 13 -->

## 下一步

- 在[样式与主题](/docs/styling)中了解按文字体系自动切换的字体栈与逻辑样式类。
- 在[无障碍](/docs/accessibility)中回顾 RTL/LTR 键盘导航与屏幕阅读器规范。
- 浏览 [Date Picker](/docs/ui/date-picker)、[Money Input](/docs/ui/money-input) 和 [File Dropzone](/docs/ui/file-dropzone) 的组件文档。
