# 列表与表格

`@bonyad/ravand/table` 将 TanStack Table v9（`createTableHook`）、TanStack Router 查询参数与 `@bonyad/ui` 数据表格组件结合在一起。筛选、排序和分页全部保存在 URL 中，刷新页面、使用浏览器前进后退或分享链接时，都能准确还原同一列表视图。

## 服务端列表的协作流程

每个基于服务端数据的列表都遵循统一的四步流程：

1. **声明 URL 契约**：在 `schemas.ts` 中使用 `tableSearch(...)`。
2. **校验并清理查询参数**：在路由上配置 `validateSearch` 与 `search: { middlewares: tableSearchMiddlewares(schema) }`。
3. **将查询参数映射为 API 参数**：在 `api.ts` 中使用 `queryOptions`。
4. **将路由绑定到表格**：在 `Page.tsx` 中将 `useTableSearch(route, schema)` 展开传入 `useAppTable(...)`。

切勿将筛选条件、排序方式或页码保存在 React 的 `useState` 中。

## 使用 `tableSearch` 定义 URL Schema

`tableSearch()` 返回一个覆盖筛选、排序和分页的 Zod Schema。无效的查询参数会自动回退到默认值，不会导致路由报错。

<!-- code 1 -->

### 支持的筛选 Schema

`table.DataTableToolbar` 会读取每个筛选字段的 Zod 类型和 `.meta({ label, options, placeholder })`，自动生成对应的控件：

| Schema                              | 工具栏控件                                                        | URL 值                            |
| ----------------------------------- | ----------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | 防抖文本搜索框                                                    | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | 单选下拉框（`options` 将值映射为标签）                            | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | 多选筛选弹出层                                                    | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | 是/否下拉选择                                                     | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                     | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker`（按语言切换日历：`fa-IR` 用波斯历，其余用公历） | `createdAt=2026-01-01~2026-01-31` |

`tableSearch` 选项：

- `filters`：URL 参数键到 Zod Schema 的映射。
- `sort`：允许排序的字段名列表（`sort=total` 升序，`sort=-total` 降序）。
- `defaultSort`：默认排序字符串，例如 `'-createdAt'`。
- `pageSize`：默认每页行数（默认为 `20`）。
- `pageSizes`：分页选择器中展示的每页行数选项（默认为 `[10, 20, 50, 100]`）。
- `pagination`：`'offset'`（默认，从 1 开始的 `page`）或 `'cursor'`（`cursor` 字符串）。

## 将 Schema 挂载到路由

将 `ordersSearch` 传给 `validateSearch`，并注册 `tableSearchMiddlewares(ordersSearch)`。该中间件会移除等于默认值的参数（`page=1`、默认 `pageSize` 和 `defaultSort`），保持链接简洁（如 `/orders`，而非 `/orders?page=1&pageSize=10&sort=-createdAt`）。

<!-- code 2 -->

## 将查询状态映射到你的 API

把查询参数的转换逻辑放在 `api.ts` 中，避免后端参数名泄漏到页面层。使用 `parseDateRange()` 可将 `dateRange()` 字符串拆分为 `{ from, to? }`：

<!-- code 3 -->

## 定义列与单元格

使用 `createAppColumnHelper<T>()` 定义表格列，它暴露了 Ravand 预注册的表头和单元格组件：

<!-- code 4 -->

列定义细节：

- 只有当列 ID 出现在 `tableSearch` 的 `sort` 数组中（或在内存表格的任意可排序列上）时，`header.DataTableColumnHeader` 才会显示升序/降序/隐藏菜单。使用 JSX 表头的列请加上 `meta: { label: '...' }`，以便列显示切换菜单展示可读名称。
- `id: 'actions'` 的展示列在横向滚动时会自动固定在行内结束侧。
- `selectColumn<T>()` 会添加本页全选与单行选择复选框。由于 `useAppTable` 默认以 `row.id` 作为 `getRowId`，跨页切换后已选行仍会被保留。

内置单元格组件（对于 `null`、`undefined` 或 `''` 均渲染 `—`）：

| 单元格             | 渲染内容                                                                 | 额外属性                                                                        |
| ------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `cell.TextCell`    | 纯文本字符串                                                             | —                                                                               |
| `cell.LtrCell`     | RTL 页面中的从左到右文本（编码、邮箱、手机号）                           | `digits`                                                                        |
| `cell.NumberCell`  | 带分组分隔符的本地化数字（`tabular-nums`）                               | `options?: Intl.NumberFormatOptions`                                            |
| `cell.MoneyCell`   | 按 `locale` 和 `currency` 格式化的金额（`$1,250.00`、`۱٬۲۵۰٬۰۰۰ تومان`） | `unit?: string`, `currency?: string`                                            |
| `cell.DateCell`    | 本地化日期（`Dec 1, 2026`、`۱۰ آذر ۱۴۰۵`）                               | `withTime?: boolean`                                                            |
| `cell.StatusCell`  | 带映射标签和样式变体的 `@bonyad/ui/badge`                                | `labels`、`variants?`（`default` \| `secondary` \| `destructive` \| `outline`） |
| `cell.BooleanCell` | 勾选/叉号图标，附带屏幕阅读器文本                                        | `yes?`、`no?`                                                                   |

## 渲染列表页

将 `useTableSearch(route, schema)` 展开传给 `useAppTable`。在 `useQuery` 中设置 `placeholderData: keepPreviousData`，这样加载下一页或新筛选结果时，旧数据仍保持可见并在角落显示加载指示器。

<!-- code 5 -->

### 各个表格部件的职责

- `useTableSearch`：从 URL 读取 `pagination` 和 `sorting`，使用 `replace: true` 执行导航，并在筛选条件、排序或每页行数变化时自动重置回第 1 页（或清空 `cursor`）。
- `table.DataTableToolbar`：为 `tableSearch` 中的每个筛选字段渲染控件；存在激活筛选时显示清除筛选按钮；支持在行内结束侧传入可选的 `actions`，并提供列可见性菜单（传入 `viewOptions={false}` 可隐藏）。你也可以传入渲染函数来替换自动生成的控件，同时保留清除筛选和列选项：

<!-- code 6 -->

- `table.DataTable`：自动处理全部查询状态：`isPending` 时渲染骨架行；出错时结合 `ErrorsAdapter.toMessage` 展示带重试按钮的错误空状态；筛选无结果时展示带清除筛选按钮的空状态；无筛选空数据时展示空状态（可用 `emptyTitle` 覆盖默认文案）；`isFetching && !isPending` 时显示半透明刷新遮罩与加载指示器。
- `table.DataTableSelectionBar`：仅在通过 `selectColumn()` 选中行时出现，展示已选数量与清空按钮，并将 `(rows, clear)` 传给你的批量操作按钮。

参见[偏移量分页列表实战示例](/docs/recipes/offset-list)与[行级与批量操作实战示例](/docs/recipes/bulk-and-row-actions)。

## 游标分页

对于追加写入的日志流或无法统计总行数的大表，可在 `tableSearch` 中设置 `pagination: 'cursor'`，URL 将使用 `cursor` 而非 `page`：

<!-- code 7 -->

在页面中省略 `rowCount`，并将 API 返回的游标传给 `table.DataTablePagination`：

<!-- code 8 -->

当上一页就是首页时传入 `prev: ''`（会从 URL 中清除 `?cursor`），传入 `null` 或 `undefined` 则禁用对应按钮。参见[游标分页列表实战示例](/docs/recipes/cursor-list)。

`next` 和 `prev` 也接受函数，适用于不返回上一页游标、由页面自己记录已访问游标的 API：

<!-- code 9 -->

对于不断加长的列表，把 `useInfiniteQuery` 的结果传给 `loadMore`，此时一个“加载更多”按钮会取代分页和每页条数：

<!-- code 10 -->

## 行级操作与批量操作

将 `OrderRowActions` 和 `DataTableSelectionBar` 与 `@bonyad/ravand/dialog` 提供的 `ConfirmButton` 搭配，用于需要二次确认的危险操作：

<!-- code 11 -->

执行批量操作时，在变更完成后调用 `clear()`（由 `DataTableSelectionBar` 作为第二个参数传入），以便删除完成后关闭选中操作栏。

## 内存表格与自定义单元格

对于详情标签页或弹窗中不需要 URL 状态和分页的小型表格，可直接调用 `useAppTable({ columns, data })`：

<!-- code 12 -->

如需注册项目专属的单元格或表头，可在 `src/modules/Panel/table.ts` 中使用 TanStack Table v9 的 `createTableHook` 扩展 `ravandTableOptions`：

<!-- code 13 -->

注意 `@bonyad/ravand` 面向 TanStack Table v9，表格状态应通过 `table.state` 读取，而不是 `table.getState()`。完整导出见 [Table API 参考](/docs/ravand/table)。
