# @bonyad/ravand-mcp

[![npm version](https://img.shields.io/npm/v/@bonyad/ravand-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand-mcp)
[![license](https://img.shields.io/npm/l/@bonyad/ravand-mcp)](https://github.com/mahtifarahani/Bonyad)

**The `ravand` CLI and MCP server for `@bonyad/ravand` — scaffold complete admin panel features in seconds, enforce clean architecture in CI, and give AI agents real tested recipes.**

[Website](https://bonyad-landing.vercel.app) · [AI & Agents Guide](https://bonyad-landing.vercel.app/docs/agents) · [@bonyad/ravand](https://www.npmjs.com/package/@bonyad/ravand) · [GitHub](https://github.com/mahtifarahani/Bonyad)

---

## Which packages do you need?

`@bonyad/ravand-mcp` is the `ravand` CLI (`ravand add`, `ravand check`, useful with or without AI) and MCP server for panels built with `@bonyad/ui` and `@bonyad/ravand`. The MCP server does not replace `@bonyad/ravand`, is never imported by your app, and does nothing until you add it to your assistant's MCP config. Two packages go into the app, and two are dev tools for whoever writes the code. All four share one version number; keep them on the same one.

| Package                                                          | What it is                                                                                                                                | Where                                             | When                                            |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| [`@bonyad/ui`](https://www.npmjs.com/package/@bonyad/ui)         | The components (shadcn on UI SDK), theme, languages                                                                                       | App dependency                                    | Always: start here                              |
| [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand) | Completes `@bonyad/ui` for admin panels: routes, tables, forms, layouts, dialogs on TanStack                                              | App dependency, on top of `@bonyad/ui` (required) | When you build a panel                          |
| [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp) | Teaches an AI assistant `@bonyad/ui`, and checks its work (`ui_doctor` / `bonyad-ui doctor`)                                              | Assistant's MCP config, never imported by the app | With `@bonyad/ui`, when you use an AI assistant |
| **`@bonyad/ravand-mcp`**                                         | Teaches an AI assistant `@bonyad/ravand` with tested recipes; also the `ravand` CLI (`ravand add`, `ravand check`), useful without AI too | MCP config; dev dependency for the CLI            | With `@bonyad/ravand`                           |

Two paths:

1. **A site or app:** `@bonyad/ui` + `@bonyad/ui-mcp`
2. **An admin panel:** `@bonyad/ui` + `@bonyad/ravand` + `@bonyad/ui-mcp` + `@bonyad/ravand-mcp`

For an admin panel:

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react tailwind-variants \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

A panel uses both `@bonyad/ui` and `@bonyad/ravand`, and `@bonyad/ravand-mcp` does not contain the UI components — so if you write code with an AI assistant (Claude Code, Cursor, Codex, …), add **both** servers to its MCP config:

```bash
# Claude Code (for Cursor, Codex, etc. add both servers to .mcp.json below)
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

---

## Why install `@bonyad/ravand-mcp`?

Architecture rules written only in a wiki stop matching the codebase within weeks. When multiple developers — or AI coding assistants — add screens to an admin panel without tooling:

- Route files bloat with business logic, `fetch` calls, and inline components.
- Every new CRUD feature takes 30 minutes of copy-paste-and-rename boilerplate across 6–8 files.
- Cross-module imports tangle into spaghetti, making features hard to refactor or delete.
- AI agents invent ad-hoc table, form, and permission patterns instead of following your panel's conventions.

`@bonyad/ravand-mcp` turns `@bonyad/ravand`'s panel structure into **executable tooling for both humans and AI**:

1. **`ravand add` (CLI & MCP):** Generates complete, idiomatic, type-safe feature modules (`list`, `form`, `dialog`, `tabs`) for any BCP 47 locale (`fa*` writes Persian labels; every other locale writes English labels ready to translate), for file-based or code-based TanStack Router.
2. **`ravand check` (CLI & MCP):** Static structure checker you can run locally and in CI to keep routes thin, API calls isolated, and imports clean — with explicit, auditable escape hatches (`// ravand-escape: <reason>`).
3. **Zero-drift MCP server:** Feeds your AI coding assistant real, tested, compiling files straight from Bonyad's reference panel (`apps/demo`) and live TSDoc API references — never stale hand-written docs.

## Why teams adopt this structure & tooling

- **Every developer and AI agent builds features the same way:** Whether a senior engineer, a new teammate, or Claude Code adds a "Customers" module, the files land in the exact same places and pass the exact same checks.
- **Structure enforced by code, not PR nitpicks:** `ravand check` catches architectural drift automatically in CI, freeing code reviews to focus on product logic.
- **Explicit escape hatches instead of silent workarounds:** When a real edge case requires breaking a rule, mark it with `// ravand-escape: <reason>`. The checker allows it and reports the escape count so tech debt stays visible.

---

## Measured impact: faster scaffolding & budget-model AI panels

| Metric                                                                                                                                      | Measured result                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ravand add list form dialog tabs Customers`                                                                                                | **18 compiling files (~430 lines) generated in < 1 second** (replacing 30–60 min of manual CRUD setup)                                                                         |
| Sketch panel builds on **free / Flash-tier models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) | **6 / 6 (100%)** produced working, lint-clean Ravand modules with live Chromium previews from Persian prompts                                                                  |
| Time to build a multi-file panel module (8–12 files, 245–523 lines)                                                                         | **1.6 – 4.4 min** typical (median **~3.6 min**; fastest first green preview in **35 seconds**; follow-up edits in **29–82 seconds**)                                           |
| MCP calls per complete feature                                                                                                              | **5 – 14 tool calls** to pull real demo recipes, APIs, and form bindings                                                                                                       |
| Automated error recovery (`ravand check` + Bonyad lint + preview checks)                                                                    | **20 / 20 errors caught & self-healed automatically (100%)**                                                                                                                   |
| One-prompt approval benchmark (`deepseek-v4.1-flash:free`)                                                                                  | Full **Warehouses CRUD** (URL filters, pagination, Jalali `DatePicker` `FormDialog`, `ConfirmButton` delete — 11 files, 451 lines) built & approved in **1 prompt (~4.4 min)** |

Because agents query real compiling recipes and verify their own output with `ravand check`, even the cheapest fast models ship clean panel features without drifting from your codebase conventions.

---

## Quick start: the `ravand` CLI

Install as a dev dependency in your panel:

```bash
pnpm add -D @bonyad/ravand-mcp
```

### Scaffold a new panel

```bash
pnpm ravand add panel --title "Harbor Clinic" --locale en-US
```

Writes a panel that runs: the shell with its name, command palette, user menu with the theme, and bottom navigation on a phone; the routes (`--routing code` for `createRoute`), auth, errors, HTTP client, a short `AGENTS.md` (if one already exists, adds or refreshes only its marked `<!-- bonyad:start -->` block), and an MSW mock API (with `public/mockServiceWorker.js` when `msw` is installed). For a language other than Persian and English it adds `modules/Panel/strings.ts` with every built-in text in English, to be translated in place. The mocks run in `vite dev`; `vite build --mode mock` keeps them in a build without a backend.

### Scaffold a new feature module

```bash
# Generate a Persian feature with a URL-driven list, form, and tabs
pnpm ravand add list form tabs Customers --title "مشتری‌ها" --item-title "مشتری"

# Preview the files and edits without writing them
pnpm ravand add list Customers --dry-run
```

`ravand add`:

- Writes thin route files and a clean `src/modules/<Feature>/` folder (`--dir` to change root, `--force` to overwrite).
- Supports any combination of `list`, `form`, `dialog`, and `tabs`.
- Supports `--locale <bcp47>` (`fa-IR`, `en-US`, `de-DE`, `ar-EG`; `fa` and `en` work as short forms; `fa*` writes Persian labels, every other language English labels to translate; when omitted, the locale of the panel's `<RavandProvider>`; without a panel, English, or Persian if `--title`/`--item-title` has Persian letters), `--routing file|code` and `--layout <routeId>` (default: the panel's own, else `file` and `(app)`), and `--client <importPath>` (default `@/modules/API/client`).
- `--api-prefix <prefix>` sets the path prefix `api.ts` passes to `request()` (default `/api`, giving `/api/customers`). Pass `--api-prefix ""` when your client's base URL already ends in `/api` (`/customers`), or e.g. `--api-prefix /v1` (`/v1/customers`). The MCP tool takes it as `apiPrefix`.
- Accepts a singular feature name too: `ravand add list form tabs Customer` writes `CustomerCreatePage`, `CustomerDetailPage` and `CustomerEditPage`, which pass `ravand check`.
- Its first line names the folder it writes to. It writes nothing in the root of a workspace: run it in the app's folder, or pass `--dir apps/admin/src`.
- `ravand add --help` lists every option.
- Does the wiring itself while the panel still has the starter's files, and says what it changed: registers and grants the permissions (`modules/Panel/auth.ts`), adds code-based routes (`router.ts`) and writes made-up data for the mock API (`mocks/handlers/`). A file you have reshaped is never touched: it prints the exact lines to paste.
- Prints only what is left to do, such as replacing placeholder types. `ravand_scaffold` gives the same edits as before / after blocks when you pass `appDir`.

### Enforce architecture in CI

```bash
pnpm ravand check                                     # The app in the current directory; exits 1 on any rule violation
pnpm ravand check --json                              # Machine-readable report for CI annotations
pnpm ravand check apps/admin                          # Another app (the folder with src/), or its src/
pnpm ravand check src/modules/Users src/modules/Groups  # Only these folders or files
```

Paths inside `src/` are checked relative to that `src/`, so `modules/Users/api.ts` is still recognised as the module's API file. All paths must belong to one app. Exit codes: `0` clean (and for `--help`), `1` problems found, `2` usage error.

Add `pnpm ravand check` alongside `tsc` and your linter in CI so structural rules never erode.

### What `ravand check` enforces (and why)

| Rule                   | What it checks                                                                                                                                                       | Why it matters                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `package-subpath`      | Imports only `@bonyad/ravand/<app\|router\|table\|form\|layouts\|dialog>` and `@bonyad/ui/<name>`                                                                    | Prevents deep internal imports and accidental barrel bundling               |
| `module-import`        | Uses `@/…` across modules and from shared `components/`/`hooks/`/`utils/`; relative paths inside a feature module; routes import modules via `@/`                    | Keeps feature boundaries obvious and refactoring safe                       |
| `module-folder`        | Every feature and nested sub-module under `modules/` is a PascalCase folder (`modules/<Feature>/modules/<Sub>/`)                                                     | Enforces predictable recursive module trees                                 |
| `route-file`           | Route files export only `Route` (no hooks, components, or helper functions)                                                                                          | Keeps routing declarative and prevents bloated route modules                |
| `page-name`            | Main page is `modules/<Feature>/Page.tsx` (`<Feature>Page`); child pages live in `modules/<Feature>/modules/<Sub>/Page.tsx` (`<Feature><Sub>Page`, singular allowed) | Recursive module layout with searchable page names in DevTools              |
| `component-file`       | Every component lives in `components/<Name>/<Name>.tsx` with an `index.ts` barrel export (outside copied `components/ui`)                                            | Clean imports and co-located types, skeletons, and sub-components           |
| `http-client`          | Only `modules/<Feature>/api.ts` (or a sub-module `api.ts`) and `modules/API/` call the HTTP client or `fetch`                                                        | Centralizes API contracts, query keys, and invalidation in one spot         |
| `icons`                | Disallows `lucide-react`                                                                                                                                             | Keeps iconography consistent on `@tabler/icons-react`                       |
| `class-utils`          | Disallows `cva`, `clsx`, `tailwind-merge`, and `@/lib/utils` outside ejected `components/ui`                                                                         | Standardizes styling on `tailwind-variants` (`tv`, `cn`)                    |
| `escape-reason`        | Requires a reason in `// ravand-escape: <reason>` (silences its own and next line, counted in output)                                                                | Makes intentional rule exceptions self-documenting and auditable            |
| `create-button`        | A list page's "new" button (table, cards, tree, calendar) is `CreateButton`                                                                                          | `C` works and shows on every list                                           |
| `mock-worker`          | A panel with MSW mocks has `public/mockServiceWorker.js`                                                                                                             | Without it the panel cannot start                                           |
| `enum-labels`          | `z.enum()` in a filter takes the list of values, not the label record given to `options`                                                                             | With the record, the labels become the values and the type is only `string` |
| `filter-options`       | A `z.enum()` filter in `tableSearch` has `options` (value → label), unless it is `hidden` or the page draws its own filters                                          | Without them the filter bar shows raw values (`in_visit`)                   |
| `package-export`       | Every name imported from `@bonyad/ravand/<module>` exists; the fix lists the real ones                                                                               | A guessed name breaks the build                                             |
| `wrapper`              | A table's parts are inside its `<table.AppTable>`, and `form.SubmitButton` inside `<Form>` or `<form.AppForm>`                                                       | Outside them the page crashes, which no type or build shows                 |
| `mock-path`            | `api.ts` requests the paths the MSW handlers answer, with the same prefix; a path with no handler is a suggestion                                                    | The dev server answers it with index.html: `Unexpected token '<'`           |
| `blank-page`           | A page doesn't return `null` until `useQuery` has data                                                                                                               | It is blank while loading, and for good after an error                      |
| `tab-index`            | A tab layout route has an `index.tsx` (or a `beforeLoad` redirect)                                                                                                   | Without it, opening the parent URL shows a blank page below the tabs        |
| `utc-day`              | A suggestion: local `Date` formatted with `toISOString().slice(0, 10)`                                                                                               | Returns the UTC day (yesterday after midnight in positive timezones)        |
| `conditional-required` | A suggestion: required schema field rendered only under a condition                                                                                                  | Validation can block Save silently when the field is hidden                 |
| `cell-digits`          | A suggestion: a phone or national ID column in a Persian panel is `<cell.LtrCell digits />`                                                                          | It shows Latin digits otherwise                                             |
| `error-message`        | A suggestion: `errors.toMessage` shows only an API error's own message                                                                                               | A lost connection shows the browser's English text                          |
| `vendor-split`         | No `maxSize` in Vite's `codeSplitting` groups                                                                                                                        | Splitting libraries by size blanks the built page while dev works           |
| `panel-strings`        | A panel in another language passes translated `strings` and `uiStrings`                                                                                              | The packages have Persian and English texts only                            |

Suggestions are printed after the problems and don't fail the check: code that works but is written the older way, such as `useHotkey(ravandHotkeys.create, …)` with a button that `CreateButton` replaces.

`mocks/`, `test/`, test files, Storybook stories, and `*.gen.ts` files are skipped automatically.

### Browser smoke check (`ravand smoke`)

```bash
pnpm ravand smoke                                     # Serves dist/ on localhost, checks routes + edit forms
pnpm ravand smoke --url http://localhost:5190         # Checks an already-running local dev server
pnpm ravand smoke --no-save --json                    # Checks routes without saving edit forms
```

Opens every route and tab in headless Chromium on desktop (`1280×900`) and phone (`390×844`), then opens each edit form and saves it unchanged against the localhost MSW mock API. Reports facts only: page errors, console errors, blank pages (including blank tab layouts), failed requests, sideways overflow, and unchanged edit saves that fail or stay silent. Refuses to save against anything that is not a localhost mock API. Playwright is an optional dependency; if it is missing, `ravand smoke` prints the one-line install command.

---

## Quick start: MCP server for AI coding assistants

Installing `@bonyad/ravand-mcp` gives you the `ravand` CLI, while the MCP server does nothing until it is added to your assistant's MCP config. A panel uses both `@bonyad/ui` and `@bonyad/ravand`, so add **both** servers (`@bonyad/ravand-mcp` does not contain the UI components).

For Claude Code:

```bash
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

For Cursor, Windsurf, Codex, or `.mcp.json`:

```json
{
  "mcpServers": {
    "bonyad-ui": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ui-mcp"]
    },
    "bonyad-ravand": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ravand-mcp"]
    }
  }
}
```

Or if installed as a devDependency, run the pinned local binaries via `"command": "pnpm", "args": ["exec", "bonyad-ravand-mcp"]` (and `"bonyad-ui-mcp"` when `@bonyad/ui-mcp` is installed locally).

### Available MCP tools

| Tool                    | What it returns                                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | Ranked recipes, API exports, form fields, and route metadata for an **English or Persian** query, plus next steps                                                                                   |
| `ravand_list_recipes`   | All verified panel recipes with summaries and file counts (pass `includeRules: true` for architecture rules)                                                                                        |
| `ravand_get_recipe`     | Real, compiling demo files and implementation notes (filter by substring with `files: ["schemas.ts", "api.ts"]`)                                                                                    |
| `ravand_get_page_ideas` | Layout ideas from real admin panels for dashboards, reports, lists, details, queues and more: options to choose from, not templates                                                                 |
| `ravand_get_api`        | Signatures and `@example` blocks from TSDoc, module indexes with prop names, `fields` bindings, or route `staticData` (batch 1–10)                                                                  |
| `ravand_scaffold`       | Exact CLI command (`ravand add …`), list of files and edits, and next steps for a `panel` or feature (`list`, `form`, `dialog`, `tabs`); pass `files: [...]` for file contents when without a shell |
| `ravand_check`          | Runs the exact same structure check as `ravand check` on your app (`appDir` or `dir`) or selected paths under `src/`                                                                                |

A long answer stops at a whole export or file, near 12 kB, and ends with the exact call for the rest. `ravand_scaffold` returns the CLI command and file list by default; hosts without a shell request file contents by name via `files`.

### Typical agent workflow

1. **Search:** `ravand_find({ "query": "دسترسی", "limit": 5 })` or `ravand_find({ "query": "cursor pagination" })`.
2. **Read a real recipe or API:** `ravand_get_recipe({ "slug": "offset-list" })` or `ravand_get_api({ "names": ["useTableSearch", "field.MoneyInput", "staticData"] })`.
3. **Scaffold & verify:** Generate files via `ravand_scaffold`, wire your API/types, then validate with `ravand_check`.

> **Tip for code-based routing with tabs:** The scaffolded code-routed panel is ready for tabs. In a router of your own, set `trailingSlash: 'preserve'` in `createRouter` so Ravand's index-tab links type-check cleanly.

---

## Hosted HTTP mode & programmatic API

Run a stateless Streamable HTTP MCP server for shared team setups:

```bash
PORT=3940 npx bonyad-ravand-mcp-http
```

- **Endpoint:** `POST /mcp` (1 MiB request body limit; returns `413` if oversized, `400` on invalid JSON)
- **Health check:** `GET /health`
- **Security:** Put TLS and authentication in front of it for non-local deployments.

For custom tooling or editor integrations, the core scaffold and checker functions are also exported from `@bonyad/ravand-mcp/core`.
