# AI Agent、MCP 服务、CLI 与 Sketch

Bonyad 通过与参考文档同一套构建管线，将文档、实战示例、脚手架和代码检查直接提供给编程助手。所有内容始终与 `@bonyad/ui`、`@bonyad/ravand` 以及 `apps/demo` 的源码保持同步。

## 接入 MCP 服务

Bonyad 提供两个只读的 [Model Context Protocol](https://modelcontextprotocol.io) 服务，各自对应一个包，且都不会被你的应用代码导入：

- **`@bonyad/ui-mcp`**：帮助 AI 助手了解 `@bonyad/ui`（支持英文或波斯语搜索组件、示例以及 `locale`/`persian`/`theme` 辅助文档），并检查代码规范（`ui_doctor` / `bonyad-ui doctor`）。
- **`@bonyad/ravand-mcp`**：通过经过测试的实战示例和 TSDoc 签名帮助 AI 助手了解 `@bonyad/ravand`，同时提供 `ravand` CLI（`ravand add`、`ravand check`），无论是否使用 AI 都能直接受益。

仅安装 MCP 包本身不会生效，必须将其加入助手的 MCP 配置中。你的应用不依赖任何 MCP 服务即可运行，MCP 服务也绝不会替代 `@bonyad/ui` 或 `@bonyad/ravand`。

- **网站或普通应用**（`@bonyad/ui`）：配置 `@bonyad/ui-mcp`。
- **管理后台**（`@bonyad/ui` + `@bonyad/ravand`）：**同时**配置 `@bonyad/ui-mcp` 和 `@bonyad/ravand-mcp`（`@bonyad/ravand-mcp` 不包含 UI 组件）。

Claude Code 配置命令：

<!-- code 1 -->

Cursor、Windsurf、Codex 或 `.mcp.json`（同时配置两个服务）：

<!-- code 2 -->

如果你将它们安装为开发依赖（`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`），可以直接运行 `bonyad-ui-mcp` 和 `bonyad-ravand-mcp` 可执行文件。在 Bonyad 自身 monorepo 中，执行 `pnpm build` 后，`.mcp.json` 会直接运行编译产物（`packages/ui-mcp/dist/index.js` 和 `packages/ravand-mcp/dist/index.js`）。

### Streamable HTTP 传输

两个包还附带无状态的 Streamable HTTP 服务，适用于托管或团队共享环境：

| 包                   | 可执行文件               | 默认端口    | 端点与健康检查                 |
| -------------------- | ------------------------ | ----------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939` | `MCP_PATH=/mcp`、`GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940` | `MCP_PATH=/mcp`、`GET /health` |

POST 请求体上限为 1 MiB（超限返回 413，非法 JSON 返回 400）。两个 HTTP 服务本身都不包含认证机制，如需暴露到 localhost 之外，请在前置层加上 TLS 与身份认证。

## `@bonyad/ui-mcp` 工具

| 工具                 | 功能说明                                                                                                                                                                                                                                                                         | 关键参数                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `ui_list_components` | 按分类列出组件（原始 shadcn 组件与 Bonyad 扩展组件）以及 `locale`、`persian` 和 `theme` 辅助模块                                                                                                                                                                                 | `kind`（`shadcn` \| `addition`）、`category`、`includeRules`                          |
| `ui_find_component`  | 根据英文或波斯语描述查找匹配的组件与辅助工具（支持规范化、词干提取和模糊匹配）                                                                                                                                                                                                   | `need` 或 `needs[]`（1–10）、`limit`                                                  |
| `ui_get_component`   | 返回导入路径、导出项、`tv` 变体、`data-slot` 部件、属性和示例；也可解析 `locale`、`persian`、辅助函数名（如 `formatMoney`）和 `theme`                                                                                                                                            | `name` 或 `names[]`（1–10）、`detail`（`compact` \| `examples` \| `full`）、`example` |
| `ui_doctor`          | 审计应用目录：检查依赖、样式表、`<html dir>` 与 `<html lang>`、`DirectionProvider`/`LocaleProvider`/`RavandProvider` 一致性、子路径导入、UI SDK `render` 与 `asChild`、Tabler 图标、`tailwind-variants`、RTL 逻辑样式类、主题 Token 、没有名称的纯图标按钮以及复制的 shadcn 文件 | `appDir`（绝对路径），可选 `files[]`                                                  |

## `@bonyad/ravand-mcp` 工具

| 工具                    | 功能说明                                                                                                                        | 关键参数                                                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ravand_find`           | 用英文或波斯语对实战示例、导出项、表单绑定与路由 `staticData` 进行相关性排序搜索，并附带下一步工具提示                          | `query`、`limit`（默认 `8`）                                                                                                                                                                           |
| `ravand_list_recipes`   | 列出所有可运行的演示实战示例及其文件数量                                                                                        | `includeRules`                                                                                                                                                                                         |
| `ravand_get_recipe`     | 返回指定实战示例（`setup`、`offset-list`、`bulk-and-row-actions`、`cursor-list`、`form`、`tabs`、`denied`）的真实演示文件与说明 | `slug`，可选 `files[]` 路径子串过滤                                                                                                                                                                    |
| `ravand_get_page_ideas` | 返回来自真实管理后台的页面布局思路（仪表盘、报表、列表、详情、工作队列、看板、设置、移动端）：提供设计选项而非死板模板          | `page`（省略时返回起步问题与页面类型列表）                                                                                                                                                             |
| `ravand_get_api`        | 返回导出项的 TSDoc 签名与示例、精简模块索引（`table`、`form` 等）、`fields` / `field.<Name>` 或 `staticData`                    | `name` 或 `names[]`（1–10）、`includeTypes`                                                                                                                                                            |
| `ravand_scaffold`       | 生成功能模块文件与后续集成说明，不直接写入磁盘                                                                                  | `feature`、`kinds[]`（`list`、`form`、`dialog`、`tabs`）、`title`、`itemTitle`、`layout`、`client`、`locale`（任意 BCP 47 标签，如 `fa-IR`、`en-US`、`de-DE`、`ar-EG`）、`routing`（`file` \| `code`） |
| `ravand_check`          | 对应用或 `src/` 下选定路径运行 Ravand 结构检查规则                                                                              | `appDir`（绝对路径），可选 `files[]`                                                                                                                                                                   |

两个服务的所有工具均为只读（`readOnlyHint: true`），且内置了 `instructions`，让 Agent 明确何时调用哪个工具。

## `ravand` CLI

`@bonyad/ravand-mcp` 还面向开发者和 CI 流水线暴露了 `ravand` CLI，底层复用与 MCP 工具完全相同的脚手架和检查器代码：

<!-- code 3 -->

### `ravand add` 选项

`ravand add <list|form|dialog|tabs>... <Feature>` 默认写入 `src/`，除非传入 `--force` 否则不会覆盖已有文件，并在完成后打印剩余集成步骤（例如替换占位类型）。

功能模块的语言、路由方式和布局取自面板。只要面板仍保留 `ravand add panel` 写入的文件，该命令还会注册并授予权限（`modules/Panel/auth.ts`）、把代码式路由加入 `router.ts`、写入模拟数据（`mocks/handlers/`），并说明改动内容。如果你改过文件结构，它会改为打印需要粘贴的代码行：

| 参数                     | 默认值                                                          | 说明                                                                                                                               |
| ------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | 功能名称                                                        | 列表、菜单和分区标题                                                                                                               |
| `--item-title <text>`    | 单数形式的功能名称                                              | 用于新建/编辑/详情视图的单数实体名称                                                                                               |
| `--layout <id>`          | 取自面板，否则为 `(app)`                                        | 受保护布局路由目录或父路由 ID                                                                                                      |
| `--client <import>`      | `@/modules/API/client`                                          | 导出 `request` 和 `toSearchParams` 的 HTTP 客户端模块                                                                              |
| `--locale <bcp47>`       | `en-US`（若 `--title`/`--item-title` 含波斯语字母则为 `fa-IR`） | BCP 47 语言标签（`fa-IR`、`en-US`、`de-DE`、`ar-EG`；也支持 `fa`/`en` 简写）。`fa*` 生成波斯语标签，其余语言生成便于翻译的英文标签 |
| `--routing <file\|code>` | 取自面板，否则为 `file`                                         | 在 `src/routes/` 下生成文件式路由，或为代码式路由生成 `modules/<Feature>/routes.tsx`。仅在新建面板或需要覆盖时使用                 |
| `--dir <path>`           | `src`                                                           | 目标源码目录                                                                                                                       |
| `--dry-run`              | `false`                                                         | 仅打印生成的文件内容而不写入磁盘                                                                                                   |
| `--force`                | `false`                                                         | 覆盖已有文件                                                                                                                       |

在你自己编写的代码式路由器中，请在 `createRouter` 中设置 `trailingSlash: 'preserve'`，以确保索引标签页链接通过类型检查。生成的面板已包含该设置。

### `ravand check` 规则

`ravand check [dir]` 会跳过 `mocks/`、`test/`、测试/Story 文件以及 `*.gen.ts`，并强制校验以下架构规范：

| 规则              | 校验内容                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | 仅允许导入 `@bonyad/ravand/{app,router,table,form,layouts,dialog}` 和 `@bonyad/ui/<name>`                         |
| `module-import`   | 跨模块、共享目录（`@/components`、`@/hooks`、`@/utils`）及路由到模块的导入使用 `@/...`；模块内部导入使用相对路径  |
| `module-folder`   | `modules/` 下的每个功能与嵌套子模块都必须是 PascalCase 目录（`modules/<Feature>/modules/<Sub>/`）                 |
| `route-file`      | 路由文件只允许导出 `Route`（不能包含 Hook、组件或辅助函数）                                                       |
| `page-name`       | 主页面位于 `modules/<Feature>/Page.tsx`（`<Feature>Page`）；子页面位于 `modules/<Feature>/modules/<Sub>/Page.tsx` |
| `component-file`  | 每个组件都位于 `components/<Name>/<Name>.tsx`，并配有 `index.ts` 汇总导出（复制出来的 `components/ui` 除外）      |
| `http-client`     | 只有 `modules/<Feature>/api.ts`（或子模块的 `api.ts`）和 `modules/API/` 可以调用 HTTP 客户端或 `fetch`            |
| `icons`           | 禁止导入 `lucide-react`（统一使用 `@tabler/icons-react`）                                                         |
| `class-utils`     | 复制出来的 `components/ui` 之外禁止使用 `cva`、`clsx`、`tailwind-merge` 或 `@/lib/utils`                          |
| `escape-reason`   | 有意豁免规则时必须注明原因                                                                                        |

如需记录有意为之的例外情况，在上一行（或同一行）添加注释：

<!-- code 4 -->

`ravand check` 会忽略该行告警，并统计总的豁免次数，方便团队定期审视这些例外。

## 包内随附的文档文件

即使未接入 MCP，在应用内工作的 Agent 也可以直接阅读打包在 `node_modules` 中的文档：

- **`AGENTS.md`**：位于 `node_modules/@bonyad/ui/AGENTS.md` 和 `node_modules/@bonyad/ravand/AGENTS.md` 的精简规范说明，可直接复制到或引用进你项目的 `AGENTS.md`。
- **包内 `llms.txt` 与 Markdown 文档**：`@bonyad/ui/llms.txt`、`@bonyad/ui/llms-full.txt`、`@bonyad/ui/docs/*`，以及 `@bonyad/ravand` 中对应的导出（`dist/llms.txt`、`dist/docs/fields.md`、`dist/docs/staticData.md`、`dist/docs/recipes/*.md`）。
- **Skills**：位于 `packages/ui/skills/`（`ui-setup`、`ui-components`、`ui-theme`）与 `packages/ravand/skills/`（`ravand-setup`、`ravand-routes`、`ravand-list-page`、`ravand-form`、`ravand-dialogs`、`ravand-hotkeys`）的 TanStack Intent 技能定义。

## Sketch

Sketch（`apps/sketch`）是包含在 Bonyad 仓库中的对话式管理后台原型工具。产品经理或设计师可以用波斯语描述页面需求，Agent 会构建带有模拟数据的真实可交互原型，并在对话旁渲染实时预览。团队成员可以直接点选界面元素发表评论、原地修改文案、回溯版本并最终确认，生成一份简洁的 `summary.md` 记录达成一致的规格。

**致谢**：Sketch 基于 Vigen 与 Mahdi 的 Sketch（[47vigen.com](https://47vigen.com)），遵循 MIT 许可证发布并保留署名（详见 `apps/sketch/LICENSE` 和 `apps/sketch/NOTICE`，其中也列出了改编自 `vercel-labs/fx0`、`dyad`、`react-grab`、`shadcn` 和 `motion-primitives` 的上游组件）。

### Sketch 如何使用 Bonyad

- **真实的 Ravand 后台**：预览框架（`apps/sketch/preview/mini-panel.tsx`）运行的是包含 `RavandProvider`、`guard()` 和 `MainLayout` 的 TanStack Router 应用。每次对话都会在 `apps/sketch/demos/<chat>/` 下写入包含 `example.tsx` 和 `files/`（`routes.tsx`、`modules/<Feature>/...`、`mock-api.ts`）的演示代码。
- **接入 MCP 的 Agent**：每个会话都会同时连接 `bonyad-ui` 和 `bonyad-ravand` 两个 MCP 服务，并可查阅 `apps/demo/src`、`packages/ui/src`、`packages/ravand/src` 与 `docs/`。
- **每次写入自动校验**：Sketch 会对生成的文件执行静态检查（`apps/sketch/server/lint/`），核对子路径导入、有效的 Tabler 图标、主题 Token、RTL 逻辑样式类、波斯语文案以及 `ravand check` 规则，并在无头 Chromium 中验证实时预览。

### 本地运行 Sketch

在 Bonyad 仓库根目录执行：

<!-- code 5 -->

在 `apps/sketch/.env.local` 中设置 `AGENT_BASE_URL`、`AGENT_API_KEY` 和 `AGENT_MODEL`（任意兼容 Anthropic 的接口）。可选配置包括 `AGENT_EFFORT`（`low`、`medium`、`high`、`xhigh`、`max`）和 `FIGMA_TOKEN`。然后启动应用：

<!-- code 6 -->

对话界面与 API 监听 `http://localhost:6010`，实时预览服务监听 `http://localhost:6011`。对话记录、快照与 Agent 状态保存在 `apps/sketch/.sketch/` 下。

如需在 Docker 中运行 Sketch（已内置 Chromium 和编译好的 MCP 服务），监听端口 `4222`（预览端口 `4223`）：

<!-- code 7 -->

## 相关指南

- 在[构建第一个页面](/docs/start)中创建新的 UI 应用。
- 在[构建管理后台](/docs/panel)中接入 Ravand 路由、身份认证与布局。
- 在[在多团队中推广 Bonyad](/docs/adoption)中了解渐进式落地计划。
