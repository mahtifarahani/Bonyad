# 表单与弹窗

`@bonyad/ravand/form` 将每个 `@bonyad/ui` 输入控件与 TanStack Form（`useAppForm`）绑定在一起，而 `@bonyad/ravand/dialog` 提供命令式模态框、二次确认与响应式表单弹窗。

页面与表单保持严格分离：表单组件只需编写一次，即可同时渲染在 [`PageLayout`](/docs/panel) 路由页面中或 `FormDialog` 中。

## 定义 Schema 与表单默认值

将 Zod 校验 Schema、表单值类型、空白默认值以及服务端数据到表单值的映射函数集中在 `schemas.ts` 中：

<!-- code 1 -->

注意 `MoneyInput` 和 `NumberInput` 保存的是 `number | undefined`（为空时为 `undefined`），这样表单状态在校验前允许数值字段为空，而在提交时通过 `orderFormSchema.parse(value)` 得到严格类型的数字。

## 构建可复用的表单组件

使用 `@bonyad/ravand/form` 提供的 `useAppForm`、`<Form form={form}>`、`<form.AppField>`、`<FormActions>` 和 `<form.SubmitButton />`，不要手动将 `@bonyad/ui` 输入控件接到 TanStack Form 上。

<!-- code 2 -->

各部分如何协同工作：

- **必填标记**：字段会自动检查 Zod Schema（优先 `validators.onChange`，否则 `onSubmit`）并为必填项标签加上标记（如需覆盖可显式传入 `required`，例如必填的 `Checkbox`）。
- **校验提示显示**：错误会在字段失焦（touched）或表单提交后显示。
- **未保存更改提醒**：当表单处于脏状态时，`useLeaveGuard(form)` 会在路由跳转时弹出确认 `AlertDialog`，并触发浏览器的 `beforeunload` 提示（提交中以及提交成功后自动失效）。
- **联动字段**：使用 TanStack Form 的 `listeners` 清空依赖字段的值，并用 `form.Subscribe` 按条件显示字段。
- **提交按钮**：`form.SubmitButton` 在提交时显示加载指示器和 `aria-busy`，并通过表单 ID 与外层 `<Form>` 保持绑定，即使 `FormActions` 将其传送到弹窗底部栏中也同样有效。

## 可用的表单字段

每个字段都会渲染 shadcn 的 `Field` 结构（`FieldLabel`、控件、`FieldDescription`、`FieldError`），支持 `label`、`description` 和 `required`，并将其余属性透传给对应的 `@bonyad/ui` 组件：

| 字段                    | `@bonyad/ui` 组件              | 存储值                                 | 常用扩展属性                                       |
| ----------------------- | ------------------------------ | -------------------------------------- | -------------------------------------------------- |
| `field.Input`           | `@bonyad/ui/input`             | `string`                               | 所有 `Input` 属性                                  |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                               | 所有 `Textarea` 属性                               |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                               | 所有 `PasswordInput` 属性                          |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                  | `grouping`、`decimal`、`min`、`max`、`step`        |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                  | `unit`、`min`、`max`、`step`                       |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                  | `options`、`placeholder`、`disabled`               |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                  | `options`、`placeholder`                           |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`      | `options`、`multiple`、`placeholder`、`disabled`   |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                  | `query`、`getLabel`、`getValue`、`initialLabel`    |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                              | 协议勾选框请传入 `required`                        |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                  | `options`、`disabled`、`orientation`               |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                              | 所有 `Switch` 属性                                 |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                               | `min`、`max`、`step`、`disabled`、`format`         |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string`（ISO `"yyyy-MM-dd"` 或 `''`） | 按语言切换日历（`fa-IR` 用波斯历，其余用公历）     |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`           | 按语言切换日期范围（`fa-IR` 用波斯历，其余用公历） |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string`（拉丁数字）                   | `length`、`disabled`                               |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                               | `dropTitle`、`accept`、`multiple`                  |

对于 `Select`、`NativeSelect`、`Combobox` 和 `RadioGroup`，`options` 是一个将值映射为显示文本的 `Record<string, string>`。

### 服务端搜索选项（`AsyncCombobox`）

当选项来自搜索接口时，使用 `field.AsyncCombobox`。输入会自动做 300 ms 防抖，拉取新结果期间旧选项保持可见：

<!-- code 3 -->

在编辑表单中请传入 `initialLabel`，这样在用户输入搜索词之前，已有 ID 就能正确显示对应标签。完整属性见[表单字段参考](/docs/ravand/fields)。

## 数组字段与拆分子表单

使用 `withForm` 配合 TanStack Form 的 `mode="array"` 拆分可重复区块：

<!-- code 4 -->

## 服务端错误与变更反馈

不要在 `onSubmit` 中用 `try/catch` 包裹 `save.mutateAsync(...)`，也不要手动调用 `toast.success`：

1. 成功时，`createQueryClient` 会读取变更的 `meta.successMessage` 和 `meta.invalidates`，自动弹出提示并刷新查询。
2. 失败时，`<Form>` 会捕获被拒绝的 Promise，调用 `markErrorHandled(error)`（避免 `createQueryClient` 重复弹 Toast），并将错误交给你的 `ErrorsAdapter`：
   - 如果 `errors.toFieldErrors(error)` 返回字段错误映射（例如 `{ 'items[0].qty': 'موجودی کافی نیست' }`），每条错误都会直接显示在对应字段下方，并在字段修改后清除。
   - 否则，将 `errors.toMessage(error)` 渲染在表单顶部的危险提示 `Alert` 中。

## 自定义表单字段

使用 `useFieldProps()` 和 `@bonyad/ui/field` 构建项目专属字段，然后通过 `ravandForm.extendForm` 统一注册一次：

<!-- code 5 -->

<!-- code 6 -->

## 在页面和弹窗中复用同一表单

由于 `OrderForm` 只负责表单本身，路由页面可以用 `PageLayout` 包裹它，而弹窗则可以用 `FormDialog` 包裹完全相同的组件：

<!-- code 7 -->

<!-- code 8 -->

在任意按钮或事件处理器中调用 `showModal` 打开它：

<!-- code 9 -->

`FormDialog` 在桌面端渲染为 `@bonyad/ui/dialog`，在移动端渲染为 `@bonyad/ui/drawer`。它会自动在底部栏添加取消按钮，并将 `<FormActions>` 传送到底部栏中，因此在 `FormDialog` 中渲染表单时无需传入 `onCancel`。每次调用 `showModal` 都会在上一次关闭动画结束后挂载一个全新的表单实例。

完整的页面和弹窗文件参见[表单实战示例](/docs/recipes/form)。

## 二次确认与自定义弹窗

### `ConfirmButton`

当按钮在执行异步操作前需要二次确认时，使用 `ConfirmButton`。它会渲染一个 shadcn `AlertDialog`，在 `onConfirm` 执行期间禁止关闭、显示加载指示器，出错时在弹窗内展示错误（并将其标记为已处理，避免 `createQueryClient` 重复弹 Toast），成功后自动关闭：

<!-- code 10 -->

传入 `details` 可在描述下方渲染额外内容（例如批量删除时的选中项列表）。

### `showConfirm`

如果要在命令式代码（如导航守卫或自定义事件处理器）中发起是/否确认，可以 await 调用 `showConfirm(...)`：

<!-- code 11 -->

### 使用 `modalDialogProps` 构建自定义弹窗

对于任何通过 `showModal(Modal, props)` 打开的自定义 shadcn `Dialog`、`AlertDialog`、`Sheet` 或 `Drawer`，直接展开传入 `modalDialogProps(useModal())`。它会自动连接 `open`、`onOpenChange`（`modal.hide()`）和 `onOpenChangeComplete`（`modal.remove()`）：

<!-- code 12 -->

如果调用方需要从 `await showModal(MyModal, props)` 获取返回值，请在调用 `modal.hide()` 之前先调用 `modal.resolve(value)`。完整签名见 [Form 参考](/docs/ravand/form)和 [Dialog 参考](/docs/ravand/dialog)。
