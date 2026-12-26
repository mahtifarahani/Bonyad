# Bonyad 文档

Bonyad 为组织内的多个团队提供统一的管理后台开发方式。当团队开发第二个后台时，可以直接复用第一个后台在导航、权限、列表和表单上的约定。

## 选择你的起点

- **[构建第一个页面](/docs/start)**。在新应用中配置 React、Tailwind 和 Bonyad UI，并验证表单在两种书写方向下都能正常工作。
- **[构建管理后台](/docs/panel)**。配置 Ravand，将路由接入身份认证，并添加一个受保护的布局。
- **[在多团队中推广 Bonyad](/docs/adoption)**。确定需要共享的约定，并按功能模块逐步迁移现有后台。
- **[接入编程助手](/docs/agents)**。让你的编辑器直接访问团队使用的组件和实战示例。

## 各个包如何协同工作

| 包                   | 提供的能力                                           | 从这里开始                                                                                   |
| -------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `@bonyad/ui`         | Base UI 组件、共享主题、语言感知输入控件与格式化工具 | [Button](/docs/ui/button)、[Date Picker](/docs/ui/date-picker)、[主题 Token](/docs/ui/theme) |
| `@bonyad/ravand`     | 面向路由、数据、表单和弹窗的 TanStack 集成           | [App](/docs/ravand/app)、[Router](/docs/ravand/router)、[Layouts](/docs/ravand/layouts)      |
| `@bonyad/ui-mcp`     | 组件查询、示例与 UI 检查                             | [UI 工具](/docs/agents)                                                                      |
| `@bonyad/ravand-mcp` | 后台实战示例、脚手架生成与结构检查                   | [Ravand 工具](/docs/agents)                                                                  |

## 查找各层能力

| 层级               | 需要配置的内容                     | 参考文档                                                                                      |
| ------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| App 与 Query       | Provider、错误映射、缓存默认项     | [App API](/docs/ravand/app)                                                                   |
| Router 与 Auth     | 路由上下文、守卫与类型化权限       | [Router API](/docs/ravand/router)、[路由元数据](/docs/ravand/staticData)                      |
| Layouts 与 Tabs    | 导航、面包屑与详情标签页           | [Layouts API](/docs/ravand/layouts)、[标签页实战示例](/docs/recipes/tabs)                     |
| Table 与 Filters   | 列定义、排序、URL 状态与分页       | [Table API](/docs/ravand/table)、[游标分页实战示例](/docs/recipes/cursor-list)                |
| Form 与 Dialog     | 字段绑定、校验与模态弹窗状态       | [Form API](/docs/ravand/form)、[字段](/docs/ravand/fields)、[Dialog API](/docs/ravand/dialog) |
| UI 与本地化        | 共享 Token、书写方向与格式化       | [样式与主题](/docs/styling)、[语言与方向](/docs/persian)、[无障碍](/docs/accessibility)       |
| MCP、CLI 与 Sketch | 组件查询、功能模块脚手架与原型设计 | [开发者工具](/docs/agents)                                                                    |

## 跟随一个订单走通整个后台

从[后台初始化](/docs/recipes/setup)开始。构建一个刷新后仍保留筛选条件的[订单列表](/docs/lists)。添加[行级与批量操作](/docs/recipes/bulk-and-row-actions)，然后将[同一个订单表单](/docs/forms)复用于独立路由和弹窗中。最后查看用户[无权限](/docs/recipes/denied)时的页面效果。

参考文档页面与 MCP 服务由同一份源码生成。实战示例展示的是[演示应用](https://github.com/mahtifarahani/Bonyad/tree/main/apps/demo)中的真实文件，包含其 Mock API 和波斯语示例数据。将其改用于你自己的项目时，请替换 Mock 请求层和演示应用专属的导入路径。
