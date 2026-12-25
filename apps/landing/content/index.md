# Bonyad documentation

Bonyad gives teams across an organization a shared way to build admin panels. A team shipping its second panel can reuse the first panel’s conventions for navigation, permissions, lists and forms.

## Choose your starting point

- **[Build your first screen](/docs/start)**. Set up React, Tailwind and Bonyad UI in a new app. Check that a form works in both text directions.
- **[Build an admin panel](/docs/panel)**. Set up Ravand, connect the router to authentication and add a protected layout.
- **[Adopt Bonyad across teams](/docs/adoption)**. Decide which conventions to share and move an existing panel one feature at a time.
- **[Connect a coding assistant](/docs/agents)**. Give your editor access to the same components and recipes your team uses.

## How the packages fit together

| Package              | What it supplies                                                                 | Start here                                                                                     |
| -------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `@bonyad/ui`         | Base UI components, a shared theme, locale-aware inputs and formatting utilities | [Button](/docs/ui/button), [Date Picker](/docs/ui/date-picker), [theme tokens](/docs/ui/theme) |
| `@bonyad/ravand`     | TanStack integration for routing, data, forms and dialogs                        | [App](/docs/ravand/app), [Router](/docs/ravand/router), [Layouts](/docs/ravand/layouts)        |
| `@bonyad/ui-mcp`     | Component lookup, examples and UI checks                                         | [UI tools](/docs/agents)                                                                       |
| `@bonyad/ravand-mcp` | Panel recipes, scaffolding and structure checks                                  | [Ravand tools](/docs/agents)                                                                   |

## Find a layer

| Layer               | What to configure                                     | Reference                                                                                                |
| ------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| App and Query       | Providers, error mapping, cache defaults              | [App API](/docs/ravand/app)                                                                              |
| Router and Auth     | Route context, guards and typed permissions           | [Router API](/docs/ravand/router), [route metadata](/docs/ravand/staticData)                             |
| Layouts and Tabs    | Navigation, breadcrumbs and detail tabs               | [Layouts API](/docs/ravand/layouts), [tabs recipe](/docs/recipes/tabs)                                   |
| Table and Filters   | Columns, sorting, URL state and paging                | [Table API](/docs/ravand/table), [cursor recipe](/docs/recipes/cursor-list)                              |
| Form and Dialog     | Field bindings, validation and modal state            | [Form API](/docs/ravand/form), [fields](/docs/ravand/fields), [Dialog API](/docs/ravand/dialog)          |
| UI and localization | Shared tokens, text direction and formatting          | [Styling](/docs/styling), [Languages and direction](/docs/persian), [accessibility](/docs/accessibility) |
| MCP, CLI and Sketch | Component lookup, feature scaffolding and prototyping | [Developer tools](/docs/agents)                                                                          |

## Follow an order through a panel

Start with the [panel setup](/docs/recipes/setup). Build an [orders list](/docs/lists) whose filters survive a refresh. Add [row and bulk actions](/docs/recipes/bulk-and-row-actions), then reuse the [same order form](/docs/forms) on a route and in a dialog. Check what a user sees when they [lack permission](/docs/recipes/denied).

The reference pages are generated from the same source as the MCP servers. Recipes show the actual files from the [demo app](https://github.com/mahtifarahani/Bonyad/tree/main/apps/demo), including its mock API and Persian sample data. Replace the mock transport and project-specific imports when adapting a recipe.
