# 快速开始

构建一个带有共享字段、校验、语言感知日期选择器和语言切换功能的订单表单。跑通之后，再引入 `@bonyad/ravand`，即可搭建完整的 [Ravand 管理后台](/docs/panel)。

已有 React 应用？直接[安装所需包](#2-install-bonyad-ui-and-tailwind-css-v4)，保留现有项目即可。如果团队已经在使用 Bonyad，可以直接跳转到[表单示例](#6-build-your-first-form)，或者[加入团队现有迁移](/docs/adoption)。

## 你需要哪些包？

其中两个包用于应用本身，另两个是写代码时的开发工具（四个包共享同一个版本号）：

- **构建网站或普通应用：** 从 `@bonyad/ui` 开始。如果你使用 AI 编程助手（Claude Code、Cursor、Codex 等），建议同时把 `@bonyad/ui-mcp` 加入其 MCP 配置。应用不依赖它也能正常运行，而且 MCP 包只有配置后才会生效。
- **构建管理后台：** 在 `@bonyad/ui` 之上添加 `@bonyad/ravand`（为 `@bonyad/ui` 补齐路由、表格、表单、布局与弹窗能力）以及 `@bonyad/ravand-mcp`（CLI 与 MCP 服务）。管理后台同时使用两个包，因此要为 AI 助手**同时**配置 `@bonyad/ui-mcp` 和 `@bonyad/ravand-mcp`（`@bonyad/ravand-mcp` 不包含 UI 组件）。参见[构建管理后台](/docs/panel)与[AI Agent、MCP 服务、CLI 与 Sketch](/docs/agents)。

## 环境要求

- **Node.js** 24（推荐用于下方的 Vite 初始化流程）
- **React** 19（`react` 与 `react-dom` `^19.0.0`）
- **Tailwind CSS** v4（`tailwindcss` `^4.3.0`）

## 1. 创建 Vite React TypeScript 应用

如果还没有项目，先用 Vite 创建一个：

<!-- code 1 -->

你也可以改用 `npm` 或 `yarn`，只需将下面命令中的包管理器替换掉即可。

## 2. 安装 `@bonyad/ui` 和 Tailwind CSS v4

安装 `@bonyad/ui`、图标库（`@tabler/icons-react`）、`tailwind-variants`（用于在业务代码中合并类名与编写变体），以及 Tailwind v4 的 Vite 插件：

<!-- code 2 -->

如果你使用 AI 助手编写代码，也请将 `@bonyad/ui-mcp` 添加到其 MCP 配置中：

<!-- code 3 -->

## 3. 启用 Tailwind Vite 插件

在 `vite.config.ts` 中将 `tailwindcss()` 与 `react()` 一同注册：

<!-- code 4 -->

## 4. 导入样式表

将 `src/index.css` 的内容替换为这一行导入：

<!-- code 5 -->

确保 `src/main.tsx` 导入了 `./index.css`。

`@bonyad/ui/styles.css` 是应用唯一需要的样式表，它已经包含：

- `@import "tailwindcss"`、`tw-animate-css` 以及 shadcn 的 Tailwind 工具类
- `@source '../'`，让 Tailwind 自动扫描 `node_modules` 中的 `@bonyad/ui` 组件
- 浅色与深色 OKLCH 主题 Token、圆角、层级阴影和动效 Token
- 内置的 `YekanBakh` 可变字体（字重 `100` 至 `900`）
- 交互控件的触感细节与默认手型光标

**不要**额外添加 `@import "tailwindcss";` 或针对 `@bonyad/ui` 的 `@source` 指令，否则会重复生成 Tailwind 样式并破坏层叠顺序。

## 5. 设置文档语言、方向与根级 Provider

Bonyad 支持任意语言，无论 RTL 还是 LTR。阅读方向（`<html dir>` 与 `DirectionProvider`）和语言（`<html lang>` 与 `LocaleProvider`）分开配置。未挂载 Provider 时，组件默认使用英语（`en-US`）和从左到右方向。

更新 `index.html`：

<!-- code 6 -->

如果是波斯语 RTL 应用，请改为 `<html lang="fa" dir="rtl">`。

接着在 `src/main.tsx` 中，用 [`DirectionProvider`](/docs/ui/direction)、`LocaleProvider`、[`TooltipProvider`](/docs/ui/tooltip) 和 [`Toaster`](/docs/ui/sonner) 包裹应用：

<!-- code 7 -->

`DirectionProvider` 用于配置 Base UI 的阅读方向，让方向敏感组件（如 [`Calendar`](/docs/ui/calendar)、[`Carousel`](/docs/ui/carousel)、[`Sidebar`](/docs/ui/sidebar)、[`Sheet`](/docs/ui/sheet) 和 [`Toaster`](/docs/ui/sonner)）保持一致。`LocaleProvider` 则独立控制内置组件标签、数字、日历和货币（波斯语、德语及其他语言的用法参见[语言与方向](/docs/persian)）。

> 如果你正在使用 `@bonyad/ravand` 构建管理后台，`RavandProvider` 会自动为你挂载 `DirectionProvider`、`LocaleProvider`、`TooltipProvider` 和 `Toaster`。参见[构建管理后台](/docs/panel)。

## 6. 构建你的第一个表单

将 `src/App.tsx` 替换为下方示例。它演示了：

- 动态切换语言、RTL/LTR（通过 `localeDirection`）以及浅色/深色模式，并与 `<html>`、`DirectionProvider` 和 `LocaleProvider` 保持同步
- 使用 [`Field`](/docs/ui/field)、`FieldLabel`、`FieldDescription` 和 `FieldError` 构建无障碍表单字段
- 在 RTL 页面中保持 LTR 的邮箱字段（`dir="ltr"`）
- 语言感知的 [`MoneyInput`](/docs/ui/money-input)（支持输入波斯、阿拉伯和拉丁数字，输出 `number | null`）
- 语言感知的 [`DatePicker`](/docs/ui/date-picker)（`en-US` 下显示公历，`fa-IR` 下显示波斯历，始终输出 ISO 格式字符串 `"yyyy-MM-dd"`）
- Tailwind 逻辑样式类（`ms-auto`、`text-start`）与语义化主题 Token

<!-- code 8 -->

运行 `pnpm dev` 并打开本地地址。试着在金额输入框中输入波斯数字（`۲۵۰۰۰۰۰`），用键盘选择一个波斯历日期，并切换 RTL/LTR 和浅色/深色模式。

## 核心约定

如果你已经熟悉 shadcn/ui，几乎所有用法都可以无缝迁移，只需记住这五条约定：

### 1. 每个组件单独从子路径导入

`@bonyad/ui` 不提供根级汇总导出，每个组件都要从各自的子路径导入：

<!-- code 9 -->

| shadcn/ui                                | `@bonyad/ui`                     |
| ---------------------------------------- | -------------------------------- |
| `@/components/ui/<name>`                 | `@bonyad/ui/<name>`              |
| `@/hooks/use-mobile`                     | `@bonyad/ui/hooks/use-mobile`    |
| 来自 `@/lib/utils` 的 `cn`               | 来自 `tailwind-variants` 的 `cn` |
| 来自 `class-variance-authority` 的 `cva` | 来自 `tailwind-variants` 的 `tv` |

### 2. 使用 Base UI 的 `render` prop，而非 `asChild`

`@bonyad/ui` 基于 Base UI 原语，而非 Radix UI，因此没有 `asChild` prop。组合触发器与多态元素时请使用 `render` prop：

<!-- code 10 -->

每当 `render` 将 [`Button`](/docs/ui/button) 替换为非按钮元素（`a`、`span` 或路由 `Link`）时，请务必传入 `nativeButton={false}`，确保 Base UI 的键盘交互和 ARIA 语义正确。

### 3. 使用 Tabler 图标并标注 `data-icon`

图标统一使用 `@tabler/icons-react`。在按钮和徽章内，为前置或后置图标加上 `data-icon="inline-start"` 或 `data-icon="inline-end"`，间距会在 RTL 和 LTR 下自动适配：

<!-- code 11 -->

### 4. 只使用逻辑 CSS 类

使用 `ms-`、`me-`、`ps-`、`pe-`、`start-`、`end-`、`border-s`、`rounded-e-*` 和 `text-start`，不要使用 `ml-`、`right-` 或 `text-left` 等物理方向类。完整对照表见[样式与主题](/docs/styling)。

### 5. 在本地定制单个组件

不要直接修改 `node_modules/@bonyad/ui` 中的文件。如果某个应用需要为特定组件定制 DOM 结构，请使用 shadcn CLI 搭配 Bonyad 预设配置（`@bonyad/ui/configs/components.json`，使用 `base-vega` 风格、`rtl: true` 和 `tabler` 图标）将其复制到项目中：

<!-- code 12 -->

随后仅修改本地副本，其余组件继续从 `@bonyad/ui/<name>` 导入。

## 常见踩坑

- **直接从 `@bonyad/ui` 导入：** `@bonyad/ui` 没有根入口，必须从 `@bonyad/ui/<name>` 导入（例如 `@bonyad/ui/button`）。
- **重复导入 `tailwindcss`：** `@bonyad/ui/styles.css` 已经包含 `@import "tailwindcss"`。删掉多余的 `@import "tailwindcss"`，以免打乱工具类顺序或导致主题覆盖失效。
- **`dir` 与 `DirectionProvider` 不一致，或缺少 `LocaleProvider`：** `DirectionProvider` 的 `direction` 默认值为 `"ltr"`，且只负责布局和方向键。如果设置了 `<html dir="rtl">` 却没有配 `<DirectionProvider direction="rtl">`，菜单、抽屉、侧边栏和日历都会在错误的一侧展开。要将内置文案、数字、货币和日历切换到波斯语或其他语言，必须同时挂载 `LocaleProvider`。
- **使用 `asChild`：** Base UI 会忽略 `asChild` 或报错，请改用 `render={<... />}`。
- **使用 `lucide-react`、`cva`、`clsx` 或 `tailwind-merge`：** 统一使用 `@tabler/icons-react` 以及 `tailwind-variants` 提供的 `cn` / `tv`。
- **硬编码十六进制色值或色板颜色（`text-emerald-600`）：** 状态展示应使用 [`Badge`](/docs/ui/badge) 的 `color`（`success`、`warning`、`info`、`destructive`），普通界面元素则使用 `bg-card`、`text-muted-foreground` 等语义化 Token。

## 下一步

- 在[样式与主题](/docs/styling)中了解 Token、字体、深色模式和逻辑样式类。
- 在[语言与方向](/docs/persian)中了解语言配置、语言感知日期/数字/金额输入控件以及波斯语工具函数。
- 在[无障碍](/docs/accessibility)中查看 WCAG 2.2 AA 实践与键盘交互规范。
- 准备搭建完整的数据驱动管理后台？请阅读[构建管理后台](/docs/panel)。
- 从 [Button](/docs/ui/button)、[Field](/docs/ui/field) 和 [Date Picker](/docs/ui/date-picker) 开始浏览组件参考文档。
