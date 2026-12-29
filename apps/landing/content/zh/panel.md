# 使用 Ravand 构建管理后台

`@bonyad/ravand` 在 `@bonyad/ui` 之上补齐了构建管理后台所需的全部能力。它将 TanStack Router、TanStack Query、TanStack Table 和 TanStack Form 与 `@bonyad/ui` 衔接起来，预配置 TanStack 原生工厂函数，并提供后台框架、身份认证守卫、URL 驱动列表、表单字段与命令式弹窗，同时不隐藏任何 TanStack API。使用 `@bonyad/ravand` 时**必须同时安装 `@bonyad/ui`**。

每项能力都从各自的子路径导入，不提供根级汇总导出：

| 子路径                   | 用途                                                                              | 参考文档                             |
| ------------------------ | --------------------------------------------------------------------------------- | ------------------------------------ |
| `@bonyad/ravand/app`     | `RavandProvider`、`createQueryClient`、`ErrorsAdapter`                            | [App 参考](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | 类型化 `staticData`、`guard()`、`useCan`、`useMenu`、`useBreadcrumbs`、默认页面   | [Router 参考](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`、`MainLayoutError`、`PageLayout`、`TabLayout`                        | [Layouts 参考](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`、`tableSearch`、`useTableSearch`、数据表格组件与单元格              | [Table 参考](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`、`Form`、`FormActions`、`useLeaveGuard`、已绑定的 `field.*` 输入控件 | [Form 参考](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`、`showModal`、`FormDialog`、`ConfirmButton`、`showConfirm`          | [Dialog 参考](/docs/ravand/dialog)   |

## 安装与配置

尚未配置 `@bonyad/ui`？请先阅读[构建第一个页面](/docs/start)。接着安装 `@bonyad/ravand`（连同 `@bonyad/ui` 和 TanStack 对等依赖），以及提供 `ravand` CLI（`ravand add`、`ravand check`）的 `@bonyad/ravand-mcp`：

<!-- code 1 -->

如果你使用 AI 编程助手（Claude Code、Cursor、Codex 等），请将**两个** MCP 服务一并加入配置：管理后台同时使用 `@bonyad/ui` 和 `@bonyad/ravand`，而 `@bonyad/ravand-mcp` 不包含 UI 组件（`.mcp.json` 配置见[AI Agent、MCP 服务、CLI 与 Sketch](/docs/agents)）：

<!-- code 2 -->

在应用的 CSS 入口（例如 `src/styles/index.css`）中各导入一次两个样式表。`@bonyad/ui/styles.css` 已经包含 Tailwind，不要再次添加 `@import "tailwindcss"`。

<!-- code 3 -->

为 TanStack Router Vite 插件配置 `routeToken: '__layout'`，让目录布局文件统一使用 `__layout.tsx`：

<!-- code 4 -->

## 错误适配器与 Query Client

将后端错误解析集中在一个文件（`src/modules/Panel/errors.ts`）中，让表单、表格、确认弹窗和 Toast 提示共用同一套映射规则：

<!-- code 5 -->

将该适配器传给 `createQueryClient({ errors })`。它会返回一个带有管理后台默认行为的标准 TanStack `QueryClient`：

- 查询在窗口重新聚焦时不自动重新请求；HTTP 4xx 错误（通过 `errors.toStatus` 判断）永不重试；其他失败最多重试两次。
- 变更（Mutation）永不重试。
- 成功的变更会读取 `meta.successMessage`（弹出 Sonner Toast 提示）和 `meta.invalidates`（使对应 Query Key 失效并等待完成）。
- 失败的变更会弹出一条错误 Toast，除非满足以下任意条件：`meta.errorMessage === false`、`errors.toFieldErrors(error)` 返回了字段级错误，或错误已被 `markErrorHandled(error)` 标记为已处理（Ravand 的 `Form` 和 `ConfirmButton` 会自动调用它）。

<!-- code 6 -->

通过向 `createQueryClient({ errors, config })` 传入 `config`，可以覆盖任意 TanStack `QueryClientConfig` 选项。

## 身份认证与类型化权限

Ravand 不存储 Token 或用户状态。你只需通过 `@bonyad/ravand/router` 的模块扩展声明一次权限联合类型，这样 `staticData.permission` 或 `useCan()` 中的拼写错误会在 TypeScript 编译时立即报错，然后导出一个 `RavandAuth` 对象：

<!-- code 7 -->

路由守卫只控制客户端导航，务必同时在后端接口层强制校验权限。

## 路由与根级 Provider

在 `src/router.ts` 中创建 Query Client 和 Router，将 `{ queryClient, auth }` 作为路由上下文传入，并注册 Ravand 默认的 `PendingPage`、`ErrorPage` 和 `NotFoundPage`：

<!-- code 8 -->

在 `src/main.tsx` 中配置 Zod 语言（波斯语校验文案可使用 `z.config(z.locales.fa())`），并用 `QueryClientProvider` 包裹 `RouterProvider`：

<!-- code 9 -->

在 `src/routes/__root.tsx` 中将 `RavandProvider` 挂载在路由器内部。这样通过 `showModal` 命令式打开的弹窗也能正常调用 `Link`、`useNavigate` 及其他路由 Hook。

<!-- code 10 -->

`RavandProvider` 统一挂载了 `DirectionProvider`、`LocaleProvider`、`ThemeProvider`、`HotkeysProvider`、`ErrorsContext`、`ModalProvider` 以及 Sonner 的 `Toaster`，切勿重复挂载。它默认采用 `locale="en-US"` 与 `dir={localeDirection(locale)}`（`"ltr"`）。如果是波斯语 RTL 后台，请设置 `<html lang="fa" dir="rtl">` 并传入 `locale="fa-IR"`。如果是其他语言（例如德语），请传入 `locale="de-DE"`、`currency="EUR"`、`strings`（Ravand 自身文案）和 `uiStrings`（`@bonyad/ui` 文案），缺失的键会自动回退到英语。参见[语言与方向](/docs/persian)。

## 受保护布局与路由守卫

在无路径的受保护布局路由 `src/routes/(app)/__layout.tsx` 上挂载一次 `guard()`：

<!-- code 11 -->

在 `MainLayout` 和 `MainLayoutError` 上传入可选的 `bottomNavigation`，即可在 `md` 断点以下启用带动画的移动端底部导航栏（`variant: 'floating' | 'docked'`、`maxItems`、`showMore`、`labelVisibility`），并支持 Apple iOS 安全区（`viewport-fit=cover`）。超出的菜单项会收入“更多”按钮中，点击后打开移动端侧边栏抽屉；各路由还可通过 `staticData.menu.bottom` 控制是否加入底部导航。

每次在 `/(app)` 下发生导航时：

1. 如果 `auth.isAuthenticated()` 返回 `false`，`guard()` 会抛出重定向，跳转至 `${auth.loginPath}?redirect=<encoded current href>`。
2. 它会检查每个匹配路由的 `staticData.permission`。只要任意一项未通过 `auth.can(permission)`，就会抛出 `AccessDeniedError`。
3. `MainLayoutError` 将 `ErrorPage` 包裹在 `MainLayout` 内，因此出现“无权访问”页面时侧边栏仍保持可见，用户可以继续切换到其他页面。

`auth.isAuthenticated()` 会立即返回结果。如果会话要等一次请求后才能恢复（令牌只保存在内存中，或使用刷新 Cookie），已登录的用户刷新页面后会被当作未登录。传入 `ready`，`guard()` 会先等待它完成。每次都要返回同一个 promise，因为 `guard()` 在每次导航前都会调用它。无人登录时 `refreshSession` 应正常完成，只有请求本身失败时才抛出错误，此时路由会显示错误页。

<!-- code 12 -->

在页面组件内部不要重复编写路由访问校验，仅在控制条件 UI 元素（如操作按钮或表格列）时使用 `useCan()`：

<!-- code 13 -->

演示应用中的完整文件请参见[初始化实战示例](/docs/recipes/setup)与[无权访问实战示例](/docs/recipes/denied)。

## 路由元数据与布局

`@bonyad/ravand/router` 为 TanStack Router 的 `StaticDataRouteOption` 扩展了五个字段：

| 字段                                                                                      | 使用方                                                                                     |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `title?: string`                                                                          | 侧边栏标签、标签页标题、面包屑（`useBreadcrumbs`）、`PageLayout` 标题以及 `document.title` |
| `icon?: RouteIcon`                                                                        | 由 `MainLayout` 通过 `useMenu()` 渲染的 Tabler 图标                                        |
| `permission?: Permission`                                                                 | 由 `guard()` 强制校验；无权访问的路由会从 `useMenu()` 和 `TabLayout` 中隐藏                |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | 将不含路径参数的路由加入侧边栏，按升序排列；`badge` 在标题旁显示一个组件，例如数量         |
| `tab?: { order?: number; badge?: ComponentType }`                                         | 将子路由作为链接标签页加入父路由的 `TabLayout`                                             |

### 分区布局（`__layout.tsx`）

目录中的 `__layout.tsx` 可以为所有子路由设置共享的面包屑标题和分区级权限：

<!-- code 14 -->

请将嵌套路由放在包含 `__layout.tsx` 的目录中，不要在缺少 `orders.tsx` 布局的情况下编写 `orders.new.tsx` 这类扁平点分文件，否则会触发 TanStack Router 插件的生成器 Bug。

### MainLayout

`MainLayout` 渲染由 `useMenu()` 填充的 shadcn `Sidebar`（移动端表现为 `Sheet`），以及带有 `SidebarTrigger` 的 `SidebarInset` 顶栏。通过 `brand` 传入侧边栏品牌区，通过 `toolbar` 传入顶部工具栏控件（如用户菜单或命令面板触发器）。

### PageLayout

`PageLayout` 只负责页面外框：在嵌套路由下根据 `useBreadcrumbs()` 渲染 `Breadcrumb` 面包屑（布局路由与其索引路由的连续同名标题会自动合并为一个），并渲染页面 `<h1>`、可选的 `description`、`actions` 与 `children`，同时更新 `document.title`。如果列表调用了 `useRememberList('orders', search)`，指向它的面包屑链接会按上次的筛选、排序和页码打开。

<!-- code 15 -->

对于聊天、地图或看板，`fill` 会让页面高度与屏幕完全一致。需要滚动的部分使用 `min-h-0 flex-1 overflow-y-auto`：

<!-- code 16 -->

### TabLayout

当父路由的子路由声明了 `staticData.tab` 时，将 `TabLayout` 用作父路由组件。每个标签页都渲染为真实的 `<Link>`，因此每个标签页都有独立 URL、支持浏览器历史记录；其 `permission` 未通过 `useCan()` 的标签页会被隐藏，同时 `guard()` 仍会拦截直接访问 URL。

<!-- code 17 -->

<!-- code 18 -->

子路由声明 `staticData.tab` 并仅渲染自身标签页内容（不要再嵌套一层 `PageLayout`）：

<!-- code 19 -->

完整的详情页实现参见[标签页实战示例](/docs/recipes/tabs)。

## 推荐的项目结构

Ravand 管理后台保持路由文件精简，并将功能模块逻辑组织在可递归嵌套的 `src/modules/<Feature>/` 目录中：

<!-- code 20 -->

由 [`ravand check`](/docs/agents) 强制校验的核心约定：

- 路由文件只导出 `Route`，不包含 Hook、组件或数据请求函数。
- 页面通过 `getRouteApi(...)` 读取路径参数与查询参数，而不是直接导入路由文件。
- 主功能页面放在 `modules/<Feature>/Page.tsx`（导出 `<Feature>Page`）；子页面放在递归的 PascalCase 子模块 `modules/<Feature>/modules/<Sub>/Page.tsx`（导出 `<Feature><Sub>Page`，允许单数形式）。
- 每个组件都位于 `components/<Name>/<Name>.tsx`，并配有一个 `index.ts` 汇总导出（复制出来的 `components/ui` 除外）。
- 只有 `modules/<Feature>/api.ts`（或子模块的 `api.ts`）以及 `modules/API/` 可以调用 HTTP 客户端或 `fetch`。
- 跨模块导入（以及共享的 `@/components`、`@/hooks`、`@/utils`）使用 `@/...`，模块内部导入使用相对路径。

## 下一步

- 在[列表与表格](/docs/lists)中构建 URL 驱动的表格与分页。
- 在[表单与弹窗](/docs/forms)中构建可复用的表单、校验与弹窗。
- 在[MCP 服务、CLI 与 Sketch](/docs/agents)中了解如何自动生成功能脚手架并检查规范。
