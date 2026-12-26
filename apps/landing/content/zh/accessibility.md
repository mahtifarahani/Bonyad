# 无障碍

`@bonyad/ui` 以 **WCAG 2.2 AA** 为目标，在 RTL 和 LTR 布局、浅色和深色主题下均提供完整的键盘导航支持。所有组件均基于 [Base UI](https://base-ui.com) 原语构建，并通过了浅色与深色模式下的自动化 `axe-core` 审计、ARIA 角色与名称单元测试，以及真实 Chromium 浏览器中的键盘交互测试。

## `@bonyad/ui` 已为你处理的能力

### 经过验证的 WCAG AA 色彩对比度

Bonyad 默认的 OKLCH 主题（`@bonyad/ui/styles.css`）修正了常见中性主题的对比度不足问题，确保两种主题下的文本均达到 WCAG AA（`4.5:1`），非文本 UI 控件均达到 `3:1`：

- **浅色模式：**
  - `--primary` 上的 `--primary-foreground`：`5.10:1`（悬停时为 `6.16:1`）
  - `--background` 上的 `--primary`：`4.78:1`
  - `--secondary` 上的 `--secondary-foreground`：`16.6:1`
  - `--muted` 上的 `--muted-foreground`：`5.26:1`（在 `--background` 上为 `5.63:1`）
  - 浅色底色上的 `--destructive`：`4.5:1+`
  - 白色背景上的 `--control-border-strong`（复选框、单选框）：`3.64:1`
- **深色模式：**
  - `--primary` 上的 `--primary-foreground`：`6.42:1`
  - `--card` 上的 `--primary`：`6.13:1`（在 `--popover` 上为 `5.75:1`）
  - `--popover` 上的 `--muted-foreground`：`7.03:1`
  - 20% 透明底色上的 `--destructive`：`4.9:1+`

浮层弹框在磨砂 `backdrop-filter` 之下保持 `--popover` 不透明，这样无论背后滚动经过什么内容，前景文字对比度都始终稳定。如果你在应用中覆盖了主题 Token，请重新核对这些前景/背景组合是否满足 AA 阈值。

### 减少动态效果

`surfaces.css` 遵循 `@media (prefers-reduced-motion: reduce)`。当用户开启“减少动态效果”时，按钮、切换按钮、分页链接、复选框、单选框、开关滑块和滑块手柄的按下缩放（`scale: none`）会被禁用，滑块过渡时长降至 `0.01ms`。

### 本地化的屏幕阅读器标签

在应用外层包裹来自 `@bonyad/ui/locale` 的 `LocaleProvider`（或在管理后台中使用 `RavandProvider`），内置的无障碍标签（包括弹窗关闭按钮 `Close` / `بستن`、加载指示器 `Loading` / `در حال بارگذاری`、分页链接、轮播控件和移动端侧边栏触发器）会根据当前 `locale`（而非 `dir`）自动本地化。英语和波斯语文案已内置；如需其他语言或自定义文案，请向 `LocaleProvider` 传入 `strings`（或向 `RavandProvider` 传入 `uiStrings`）。请始终将 `<html lang>`（例如 `en`、`fa`、`de`、`ar`）设置为与页面内容一致，以便屏幕阅读器选用正确的语音和朗读规则（参见[语言与方向](/docs/persian)）。

### RTL 键盘导航

Bonyad 对上游原语中在 RTL 模式下会失效的键盘行为做了补丁修复：

- **[`Calendar`](/docs/ui/calendar) 与 [`JalaliCalendar`](/docs/ui/jalali-calendar)：** DOM 焦点会正确跟随 DayPicker 当前激活的日期按钮（将 `ref` 转发给 `CalendarDayButton`），方向键遵循当前阅读方向。在 RTL 模式下，`ArrowLeft` 移至下一天，`ArrowRight` 移至前一天。
- **[`DatePicker`](/docs/ui/date-picker) 与 [`DateRangePicker`](/docs/ui/date-range-picker)：** 通过键盘打开弹出层时，初始焦点直接落在已选日期（或今天）上；关闭后焦点恢复到触发按钮。
- **[`Carousel`](/docs/ui/carousel)：** 左右方向键在 RTL 和 LTR 模式下均与视觉滑动顺序一致。
- **[`NumberInput`](/docs/ui/number-input) 与 [`MoneyInput`](/docs/ui/money-input)：** 在带千分位分隔符的数字中编辑位数时，光标会在下一次按键前准确恢复到对应的数字位置。
- **[`FileDropzone`](/docs/ui/file-dropzone)：** 将隐藏的 `<input type="file">` 移出 Tab 焦点顺序（`tabIndex={-1}`、`aria-hidden`），并把 `id` 转发到可见的触发按钮；已选文件作为 `role="listitem"` 渲染在 `ItemGroup`（`role="list"`）中，每个文件都有独立的移除标签。
- **[`Sidebar`](/docs/ui/sidebar)：** 可通过键盘快捷键 `Ctrl+B` / `Cmd+B` 顺畅切换展开与收起。

## 应用中必须遵循的核心模式

即使底层原语具备无障碍能力，应用代码仍需提供正确的语义。以下模式均直接来自真实的无障碍审计结果。

### 1. 在 `Button` 内渲染链接时传入 `nativeButton={false}`

Base UI 的 [`Button`](/docs/ui/button) 默认具备原生 `<button>` 语义。每当你通过 `render` prop 渲染非按钮元素（如 `<a>`、`<span>` 或路由 `<Link>`）时，请务必加上 `nativeButton={false}`：

<!-- code 1 -->

省略 `nativeButton={false}` 会导致链接元素上出现不匹配的原生按钮属性。

### 2. 使用 `Field` 关联标签、说明与错误提示

使用匹配的 `htmlFor` 和 `id`，将每个输入控件（包括 `DatePicker`、`NumberInput`、`MoneyInput`、`PasswordInput` 和 `FileDropzone`）关联到 [`FieldLabel`](/docs/ui/field)。通过在 `Field` 上设置 `data-invalid`、在可聚焦控件上设置 `aria-invalid` 来传递校验状态，并将错误文案渲染在 `FieldError`（自带 `role="alert"`）中：

<!-- code 2 -->

### 3. 保持单一 `<main>` 地标与清晰的标题层级

- [`SidebarInset`](/docs/ui/sidebar) **本身就是**页面的 `<main>` 元素，切勿在 `SidebarInset` 内再嵌套另一个 `<main>`。
- 当页面包含多个 `<nav>` 时，为导航地标提供有意义的名称（`<nav aria-label="Main navigation">`）。
- 每个页面只渲染一个 `<h1>`，包括空状态、404 和无权访问页面。

### 4. 为每个弹窗、弹出层和纯图标按钮命名

- 在 [`Dialog`](/docs/ui/dialog) 中始终包含 `DialogTitle`，在 [`AlertDialog`](/docs/ui/alert-dialog) 中始终包含 `AlertDialogTitle`。如果视觉设计不展示标题，请添加 `className="sr-only"`，而不要省略该组件。
- 为没有显式标题的 [`PopoverContent`](/docs/ui/popover) 提供 `aria-label`（例如 `<PopoverContent aria-label="Filter options">`）。
- 始终为纯图标按钮提供 `aria-label`：

<!-- code 3 -->

### 5. 将按钮内的加载指示器标记为 `aria-hidden`

[`Spinner`](/docs/ui/spinner) 默认带有 `role="status"` 和本地化的 `aria-label`（`Loading` / `در حال بارگذاری`），因此可以单独使用。在已有可见文字的按钮内，应对辅助技术隐藏 Spinner，并改为在按钮上设置 `aria-busy`：

<!-- code 4 -->

### 6. 对切换按钮使用稳定标签与 `aria-pressed`

对于二态切换按钮（如主题切换、筛选开关或密码可见性切换），应保持**唯一**且稳定的无障碍名称，通过 `aria-pressed` 表达状态，而不要在点击时更改按钮标签。[`PasswordInput`](/docs/ui/password-input) 正是遵循这一模式（`aria-label={toggleLabel}` + `aria-pressed={visible}`）。

### 7. 为表格选择复选框添加标签

在支持行选择的表格或列表中，为表头和每一行的 [`Checkbox`](/docs/ui/checkbox) 提供描述性的 `aria-label`：

<!-- code 5 -->

## 在应用中测试无障碍

结合两层检查，在发布前及时拦截回归问题：

### 组件测试（Vitest + Testing Library）

按无障碍角色和名称查询元素（`getByRole`、`getByLabelText`），并使用 `userEvent.tab()` 和 `userEvent.keyboard()` 驱动交互，而不是直接点击内部 DOM 节点：

<!-- code 6 -->

### 整页审计（Playwright + `@axe-core/playwright`）

在真实 Chromium 中分别于浅色和深色模式下运行 `axe-core`，覆盖打开状态的弹窗、菜单和弹出层，并测试 jsdom 无法模拟的键盘流程（例如 RTL 日历方向键）：

<!-- code 7 -->

## 下一步

- 在[快速开始](/docs/start)中回顾 `DirectionProvider`、`LocaleProvider` 和 `<html lang dir>` 的初始配置。
- 在[样式与主题](/docs/styling)中查看完整的 OKLCH 颜色 Token 与减少动态效果样式。
- 在[语言与方向](/docs/persian)中了解 `LocaleProvider`、本地化 UI 文案及语言感知输入控件。
- 查看无障碍表单与浮层原语，如 [Field](/docs/ui/field)、[Dialog](/docs/ui/dialog) 和 [Popover](/docs/ui/popover)。
