# 样式与主题

`@bonyad/ui` 使用 Tailwind CSS v4、OKLCH CSS 自定义属性和 [tailwind-variants](https://www.tailwind-variants.org) 构建组件样式。所有样式都通过单一样式表入口（`@bonyad/ui/styles.css`）引入，开箱即提供受 HeroUI 启发的浅色与深色色板、分层表面体系、按文字体系自动切换的字体栈、按压触感动效以及 WCAG AA 级对比度。

## `@bonyad/ui/styles.css` 的结构

在应用入口 CSS 中导入 `@bonyad/ui/styles.css`，会按顺序加载内部各层：

<!-- code 1 -->

包内入口依次组合了以下内容：

1. **`globals.css`**：导入 `tailwindcss`、`tw-animate-css` 和 `shadcn/tailwind.css`，声明 `@custom-variant dark (&:is(.dark *));`，并将语义化 CSS 变量映射到 Tailwind 的 `@theme inline` Token。
2. **`fonts.css`**：注册内置的 `YekanBakh` 可变字体（`YekanBakh-VF.woff2`，字重 `100 900`，`font-display: swap`）。
3. **`theme.css`**：唯一的品牌主题文件，定义浅色（`:root:not(.dark)`）与深色（`.dark`）OKLCH 色板、表面层级、圆角、阴影、缓动曲线，以及按文字体系区分的字体栈（`--ui-font-fa`、`--ui-font-en`）。
4. **`surfaces.css`**：位于 `@layer components` 内的零权重（`:where(...)`）组件质感增强，包括按压缩放触感、实心主按钮微光、抬升模态阴影、磨砂玻璃浮层、弹性开关/滑块手柄以及 `prefers-reduced-motion` 降级。
5. **`cursor.css`**：为可用的交互元素（`button`、`[role="button"]`、标签页、菜单项、复选框、单选框、开关、组合框、`label[for]`、`summary`、`select`）恢复 `cursor: pointer`，覆盖 Tailwind v4 对按钮的 `cursor: default` 重置。
6. **`@source '../'`**：指示 Tailwind CSS v4 自动扫描 `@bonyad/ui` 编译后的组件类名。

由于 `surfaces.css` 中的所有规则都在 `@layer components` 内使用 `:where(...)`，你通过 `className` 传入的任何 Tailwind 工具类（`@layer utilities`）都能干净地覆盖它们，不会出现选择器权重冲突。

## 语义化颜色 Token

请使用语义化 Tailwind 类名（`bg-background`、`bg-card`、`text-muted-foreground`、`border-border`、`bg-primary`），避免硬编码十六进制色值、`oklch(...)` 字面量或原始 Tailwind 色板类名（`bg-blue-500`、`text-emerald-600`）。

### 色板与表面层级

Bonyad 采用清晰的抬升层级，让不同界面在浅色和深色模式下都能自然区分：

- **浅色模式：** 柔和冷灰画布（`--background`）→ 纯白卡片、输入框与弹出层（`--card`、`--field-surface`、`--popover`），搭配细线边框和柔和多层阴影。
- **深色模式：** 深色画布（`--background`）→ 抬升卡片（`--card`）→ 浮层弹框（`--popover`），每层带有细线边框和 `1px` 顶部内高光。

| Token                    | 工具类示例                  | 浅色（`:root:not(.dark)`） | 深色（`.dark`）          | 用途                                  |
| ------------------------ | --------------------------- | -------------------------- | ------------------------ | ------------------------------------- |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`   | `oklch(0.125 0.006 260)` | 页面画布                              |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | 默认正文文字                          |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`             | `oklch(0.165 0.007 260)` | 卡片与抬升面板                        |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | 卡片内文字                            |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`             | `oklch(0.2 0.008 260)`   | 弹窗、菜单与弹出层                    |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | 浮层内文字                            |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`   | `oklch(0.66 0.18 256)`   | 电光蓝品牌强调色                      |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`             | `oklch(0.125 0.006 260)` | 主色表面上的文字                      |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`   | `oklch(0.24 0.009 260)`  | 柔和中性表面（`variant="secondary"`） |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | 次级表面上的文字                      |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`   | `oklch(0.215 0.008 260)` | 浅填充与分区底色                      |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`     | `oklch(0.71 0.01 260)`   | 次要/辅助文案（AA 对比度）            |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`   | `oklch(0.25 0.01 260)`   | 悬停与激活项背景                      |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | 强调背景上的文字                      |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`    | `oklch(0.72 0.17 22)`    | 错误与危险操作（AA 对比度）           |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`     | `oklch(0.77 0.18 152)`   | 已完成、已通过                        |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`     | `oklch(0.82 0.155 75)`   | 需要关注                              |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`    | `oklch(0.77 0.125 235)`  | 进行中、中性通知                      |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`   | `oklch(1 0 0 / 8%)`      | 细分隔线与卡片描边                    |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`    | `oklch(1 0 0 / 12%)`     | 输入框边框                            |
| `--ring`                 | `ring-ring`                 | `var(--primary)`           | `var(--primary)`         | 焦点轮廓环                            |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`   | `oklch(0.14 0.007 260)`  | 侧边栏背景                            |

除标准 shadcn Token 外，`theme.css` 还定义了组件内部使用的控件与交互 Token：

- `--primary-hover`：实心主按钮悬停时的加深/提亮填充色
- `--field-surface`：字段背景色（浅色为 `oklch(1 0 0)`，深色为 `oklch(1 0 0 / 3.5%)`）
- `--input-hover`：输入框和描边按钮悬停时的边框色
- `--control-border-strong`：复选框与单选框的 3:1+ 对比度边框
- `--control-track`：开关与滑块未选中状态的轨道背景
- `--overlay-scrim`：弹窗/抽屉遮罩层（浅色为 `oklch(0.2 0.015 260 / 24%)`，深色为 `oklch(0 0 0 / 55%)`）

### 状态颜色

`--success`（完成、通过）、`--warning`（需关注）、`--info`（进行中）和 `--destructive`（错误、删除）只用于表达业务语义，切勿用于纯装饰。每种颜色在两种主题下都通过了 AA 对比度验证。它们各自还配有更明亮的 `-soft` 变体（如 `bg-success-soft/16`），用于徽章和提示框的底色；请配合透明度使用，切勿将其作为文字颜色。[`Button`](/docs/ui/button)、[`Badge`](/docs/ui/badge) 和 [`Alert`](/docs/ui/alert) 通过 `color` 接收状态色，与表示形态的 `variant`（`default` 实心、`secondary` 柔和、`outline`、`ghost`、`link`）相互独立，两者可自由组合。将业务状态映射到 `color`：

<!-- code 2 -->

## 定制应用品牌色

要应用自己的品牌色或圆角，请在 `@import '@bonyad/ui/styles.css';` **之后**覆盖对应的 CSS 自定义属性。

注意 `theme.css` 将浅色模式的颜色 Token 放在 `:root:not(.dark)` 中，而非普通的 `:root`。因为 `:root:not(.dark)` 的选择器权重高于 `.dark`，请把浅色覆盖写在 `:root:not(.dark)` 中（深色覆盖写在 `.dark` 中），以免浅色覆盖意外覆盖掉深色模式：

<!-- code 3 -->

`--success`、`--warning`、`--info` 和 `--destructive` 的覆盖方式相同。在浅色模式下，请一并覆盖对应的 `-soft` 变体（如 `--success-soft`：同色相，亮度更高）。

定制品牌色时，请保持使用 `oklch(...)` 格式，并检查 WCAG AA 对比度（`--primary` 上的文字，以及 `--background` 和 `--card` 上的 `--primary` 链接，对比度均至少达到 `4.5:1`）。具体对比度目标见[无障碍](/docs/accessibility)。

## 深色模式

深色模式由 `<html>` 上的 `.dark` 类驱动（`@custom-variant dark (&:is(.dark *));`）。你可以用 `document.documentElement.classList.toggle('dark', isDark)` 手动切换，也可以接入 `next-themes`（[`Toaster`](/docs/ui/sonner) 也会读取它）：

<!-- code 4 -->

## 排版与按文字体系自动切换字体

Bonyad 在 `:root` 上维护了两套内置字体栈：

- `--ui-font-fa`：`'YekanBakh', ui-sans-serif, system-ui, ...`（YekanBakh 内置于 `@bonyad/ui` 中，仅在用到时才下载）
- `--ui-font-en`：`'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif`（如果想用 Inter 替代系统 UI 字体，可自行加载）

当前生效的字体栈（`--ui-font-sans`）会根据元素的 **`lang` 属性**按文字体系自动切换（`:lang(fa, ar, ur, ckb, ps, sd, ug)` 使用 `--ui-font-fa`，其他所有 `[lang]` 使用 `--ui-font-en`），而**不是**依据 `dir` 属性。这样设计是有意为之的：

- 波斯语或阿拉伯语页面中的 `<span lang="en">API Key</span>` 片段会自动以 `--ui-font-en` 渲染。
- `<html lang="fa">` 页面中带有 `<Input dir="ltr" />` 的手机号或验证码输入框仍会保持阿拉伯文字体系字体，避免突兀的字体回退。

要为应用替换这两套字体栈中的任意一套，请加载你的字体文件并在 `:root` 上覆盖 `--ui-font-fa` 或 `--ui-font-en`。如需支持第三种文字体系（例如日语），请直接针对 `:lang(...)` 设置：

<!-- code 5 -->

**不要**在 `:root` 上直接覆盖 `--font-sans` 或 `--ui-font-sans`：`--font-sans` 由 Tailwind 的 `@theme inline` 内联，而 `--ui-font-sans` 会在各 `:lang(...)` 规则中被重新赋值。

字号体系同样按 `lang` 对应的文字体系生效。阿拉伯文字体系语言（`fa`、`ar`、`ur`、`ckb`、`ps`、`sd`、`ug`）会获得 13px 的 `text-xs`、更高的行高（`text-sm` 为 14/22px，而非 14/20px）以及零字距（字距会破坏连写字母）；其他语言保持 Tailwind 默认值。同一套 `text-sm`、`leading-snug` 和 `tracking-tight` 类适用于所有语言。如需调整字号，在 `:root` 上设置对应 Token 即可，例如 `--text-sm`。

## 圆角、阴影与触感动效

`theme.css` 将语义化的圆角、阴影和过渡 Token 直接映射到了 Tailwind 工具类：

- **圆角：** `--radius`（`0.875rem`）、`--radius-sm`（`0.5rem`）、`--radius-md`（`0.625rem`）、`--radius-lg`（`0.875rem`）、`--radius-xl`（`1rem`）、`--radius-2xl`（`1.25rem`）以及 `--field-radius`（`var(--radius-md)`）。
- **阴影：**
  - `shadow-xs` → `--shadow-field`（输入框、描边按钮）
  - `shadow-sm` → `--shadow-surface`（卡片与面板）
  - `shadow-md` → `--shadow-overlay`（弹出层、菜单、工具提示）
  - `shadow-lg` → `--shadow-overlay-lg`（弹窗、确认弹窗、抽屉）
  - `--shadow-primary`：主按钮上的柔和彩色阴影与顶部内高光
- **动效：**
  - `--ease-smooth`：`cubic-bezier(0.22, 1, 0.36, 1)`（默认 Tailwind 过渡曲线，`180ms`）
  - `--ease-spring`：`cubic-bezier(0.34, 1.36, 0.64, 1)`（开关与滑块手柄）
  - `--ui-press-scale`：`0.97`（按钮、切换按钮和分页链接的细微按压缩放）

浮层弹框（`PopoverContent`、`SelectContent`、`DropdownMenuContent`、`ComboboxContent`、`HoverCardContent` 及子菜单内容）在浏览器支持时会自动获得柔和的磨砂玻璃背景（`backdrop-filter: blur(18px) saturate(160%)`），同时保持 `--popover` 不透明以确保文字对比度可控。在 `@media (prefers-reduced-motion: reduce)` 下，所有按压缩放和弹性过渡都会自动关闭。

## 使用 `tailwind-variants` 编写组件样式

请使用来自 `tailwind-variants` 的 `cn` 和 `tv`，而不要使用 `class-variance-authority`、`clsx`、`tailwind-merge` 或本地的 `@/lib/utils` 辅助函数：

<!-- code 6 -->

[`Button`](/docs/ui/button) 和 [`Toggle`](/docs/ui/toggle) 还支持 Base UI 的函数式 `className={(state) => ...}` 写法，Bonyad 会在传入 `tv` 之前先执行该函数。

## 使用逻辑样式类实现 RTL 与 LTR 布局

在布局和组件代码中切勿使用物理左右类。Tailwind CSS v4 内置的逻辑样式类会在 `dir="rtl"` 和 `dir="ltr"` 之间自动镜像翻转：

| 避免（物理方向）               | 使用（逻辑方向）               | 含义                      |
| ------------------------------ | ------------------------------ | ------------------------- |
| `ml-*`, `mr-*`                 | `ms-*`, `me-*`                 | 行内起始 / 结束外边距     |
| `pl-*`, `pr-*`                 | `ps-*`, `pe-*`                 | 行内起始 / 结束内边距     |
| `left-*`, `right-*`            | `start-*`, `end-*`             | 行内起始 / 结束定位偏移   |
| `border-l`, `border-r`         | `border-s`, `border-e`         | 行内起始 / 结束边框       |
| `rounded-l-*`, `rounded-r-*`   | `rounded-s-*`, `rounded-e-*`   | 行内起始 / 结束圆角       |
| `rounded-tl-*`, `rounded-tr-*` | `rounded-ss-*`, `rounded-se-*` | 起始-起始 / 起始-结束边角 |
| `rounded-bl-*`, `rounded-br-*` | `rounded-es-*`, `rounded-ee-*` | 结束-起始 / 结束-结束边角 |
| `text-left`, `text-right`      | `text-start`, `text-end`       | 沿阅读方向的文本对齐      |

### 方向性图标与 LTR 文本岛

- **方向性图标**（表示“下一步”或“返回”的箭头、尖括号）：可以直接依赖已内置翻转逻辑的 Bonyad 组件（如 [`Calendar`](/docs/ui/calendar)、[`Carousel`](/docs/ui/carousel) 和 [`Pagination`](/docs/ui/pagination)），或者在你自己的方向性图标上添加 `rtl:rotate-180`。
- **RTL 页面中的 LTR 文本岛**：对于天然从左到右展示的数据（邮箱、URL、电话号码、追踪编号和代码片段），请为其包裹 `dir="ltr"`。

<!-- code 7 -->

## 下一步

- 在[语言与方向](/docs/persian)中深入了解 `LocaleProvider`、语言感知输入控件和波斯语工具函数。
- 在[无障碍](/docs/accessibility)中查看主题如何满足 WCAG 2.2 AA 对比度与动效标准。
- 探索带样式的基础组件，如 [Button](/docs/ui/button)、[Card](/docs/ui/card) 和 [Badge](/docs/ui/badge)。
