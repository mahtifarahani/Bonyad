# Agents, MCP servers, CLI and Sketch

Bonyad ships its documentation, recipes, scaffolding and lint checks directly to coding assistants from the same build pipeline that powers the reference docs. Everything stays in sync with the source code in `@bonyad/ui`, `@bonyad/ravand` and `apps/demo`.

## Connect the MCP servers

Bonyad provides two read-only [Model Context Protocol](https://modelcontextprotocol.io) servers—each one covers its own package, and neither is imported by your app:

- **`@bonyad/ui-mcp`**: teaches an AI assistant `@bonyad/ui` (English or Persian component search, examples, `locale`/`persian`/`theme` helper docs) and checks its work (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`**: teaches an AI assistant `@bonyad/ravand` with tested recipes and TSDoc signatures, and also ships the `ravand` CLI (`ravand add`, `ravand check`), useful with or without AI.

Installing an MCP package does nothing by itself until you add it to your assistant's MCP config. Your app runs without any MCP server, and an MCP server never replaces `@bonyad/ui` or `@bonyad/ravand`.

- **A site or app** (`@bonyad/ui`): configure `@bonyad/ui-mcp`.
- **An admin panel** (`@bonyad/ui` + `@bonyad/ravand`): configure **both** `@bonyad/ui-mcp` and `@bonyad/ravand-mcp` (`@bonyad/ravand-mcp` does not contain the UI components).

For Claude Code:

```bash
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
# For a Ravand admin panel, add bonyad-ravand too:
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

For Cursor, Windsurf, Codex, or `.mcp.json` (both servers):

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

If you install them as dev dependencies (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`), run the `bonyad-ui-mcp` and `bonyad-ravand-mcp` binaries directly. Inside the Bonyad monorepo itself, `.mcp.json` runs the built files (`packages/ui-mcp/dist/index.js` and `packages/ravand-mcp/dist/index.js`) after `pnpm build`.

### Streamable HTTP transport

Both packages also ship stateless Streamable HTTP servers for hosted or shared environments:

| Package              | Binary                   | Default port | Endpoint & health check        |
| -------------------- | ------------------------ | ------------ | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939`  | `MCP_PATH=/mcp`, `GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940`  | `MCP_PATH=/mcp`, `GET /health` |

POST bodies are capped at 1 MiB (413 for oversized payloads, 400 for invalid JSON). Neither HTTP binary includes authentication—place TLS and auth in front of them when exposing them beyond localhost.

## `@bonyad/ui-mcp` tools

| Tool                 | What it does                                                                                                                                                                                                                                                                                                                    | Key arguments                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `ui_list_components` | Lists components by category (raw shadcn vs Bonyad addition) plus `locale`, `persian` and `theme` helpers                                                                                                                                                                                                                       | `kind` (`shadcn` \| `addition`), `category`, `includeRules`                         |
| `ui_find_component`  | Finds matching components and helpers for English or Persian descriptions (with normalization, stemming and fuzzy matching)                                                                                                                                                                                                     | `need` or `needs[]` (1–10), `limit`                                                 |
| `ui_get_component`   | Returns import path, exports, `tv` variants, `data-slot` parts, props and examples; also resolves `locale`, `persian`, helper names (like `formatMoney`) and `theme`                                                                                                                                                            | `name` or `names[]` (1–10), `detail` (`compact` \| `examples` \| `full`), `example` |
| `ui_doctor`          | Audits an app folder for dependency, stylesheet, `<html dir>` and `<html lang>`, `DirectionProvider`/`LocaleProvider`/`RavandProvider` alignment, subpath imports, UI SDK `render` vs `asChild`, Tabler icons, `tailwind-variants`, logical RTL classes, theme tokens, icon-only buttons without a name and copied shadcn files | `appDir` (absolute path), optional `files[]`                                        |

## `@bonyad/ravand-mcp` tools

| Tool                    | What it does                                                                                                                                                                                                                                                                                                          | Key arguments                                                                                                                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | Ranked search across recipes, exports, form bindings and route `staticData` in English or Persian, with next-tool hints                                                                                                                                                                                               | `query`, `limit` (default `8`)                                                                                                                                                                      |
| `ravand_list_recipes`   | Lists all 17 verified demo recipes with summaries and file counts                                                                                                                                                                                                                                                     | `includeRules`                                                                                                                                                                                      |
| `ravand_get_recipe`     | Returns the real demo files and notes for any of the 17 recipes (`setup`, `offset-list`, `bulk-and-row-actions`, `cursor-list`, `form`, `stepped-form`, `tabs`, `dashboard-page`, `record-page`, `work-queue`, `denied`, `keyboard-shortcuts`, `csv-export`, `real-api`, `saved-views`, `record-history`, `mock-api`) | `slug`, optional `files[]` path substring filter                                                                                                                                                    |
| `ravand_get_page_ideas` | Returns layout ideas from real admin panels (dashboard, report, list, detail, work queue, board, settings, phone): options, not templates                                                                                                                                                                             | `page` (omit it for the starting questions and the kinds of page)                                                                                                                                   |
| `ravand_get_api`        | Returns TSDoc signatures and examples for exports, a compact module index (`table`, `form`, …), `fields` / `field.<Name>`, or `staticData`                                                                                                                                                                            | `name` or `names[]` (1–10), `includeTypes`                                                                                                                                                          |
| `ravand_scaffold`       | Generates feature module files and follow-up integration notes without writing to disk                                                                                                                                                                                                                                | `feature`, `kinds[]` (`list`, `form`, `dialog`, `tabs`), `title`, `itemTitle`, `layout`, `client`, `locale` (any BCP 47 tag, e.g. `fa-IR`, `en-US`, `de-DE`, `ar-EG`), `routing` (`file` \| `code`) |
| `ravand_check`          | Runs the Ravand structure rules on an app or selected paths under `src/`                                                                                                                                                                                                                                              | `appDir` (absolute path), optional `files[]`                                                                                                                                                        |

Every tool in both servers is read-only (`readOnlyHint: true`), and both servers ship built-in `instructions` so agents know when to call each tool.

## `ravand` CLI

`@bonyad/ravand-mcp` also exposes the `ravand` CLI for people and CI pipelines, powered by the exact same scaffold and checker code as the MCP tools:

```bash
pnpm add -D @bonyad/ravand-mcp

# Scaffold a Persian feature with file-based routes
pnpm ravand add list form tabs Customers --title "مشتری‌ها" --item-title "مشتری"

# Preview output, edits included, without writing files
pnpm ravand add list Customers --dry-run

# Run structure checks (exits 1 if any rule fails)
pnpm ravand check
pnpm ravand check --json
```

### `ravand add` options

`ravand add <list|form|dialog|tabs>... <Feature>` writes under `src/` by default, refuses to overwrite existing files unless `--force` is passed, and prints the remaining integration steps (such as replacing placeholder types).

A feature takes its language, routing and layout from the panel. While the panel still has the files `ravand add panel` wrote, the command also registers and grants the permissions (`modules/Panel/auth.ts`), adds code-based routes to `router.ts` and writes mock data (`mocks/handlers/`), and says what it changed. In a file you have reshaped, it prints the lines to paste instead:

| Flag                     | Default                                                              | Purpose                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--title <text>`         | Feature name                                                         | List, menu and section title                                                                                                                                       |
| `--item-title <text>`    | Singular feature name                                                | Singular entity title for create/edit/detail views                                                                                                                 |
| `--layout <id>`          | The panel's, else `(app)`                                            | Protected layout route folder or parent route ID                                                                                                                   |
| `--client <import>`      | `@/modules/API/client`                                               | HTTP client module exporting `request` and `toSearchParams`                                                                                                        |
| `--locale <bcp47>`       | `en-US` (or `fa-IR` if `--title`/`--item-title` has Persian letters) | BCP 47 locale (`fa-IR`, `en-US`, `de-DE`, `ar-EG`; `fa`/`en` short forms work). `fa*` writes Persian labels; every other locale writes English labels to translate |
| `--routing <file\|code>` | The panel's, else `file`                                             | File routes under `src/routes/`, or `modules/<Feature>/routes.tsx` for code-based routing. Needed only for a new panel, or to override                             |
| `--dir <path>`           | `src`                                                                | Target source directory                                                                                                                                            |
| `--dry-run`              | `false`                                                              | Print generated files without writing                                                                                                                              |
| `--force`                | `false`                                                              | Overwrite existing files                                                                                                                                           |

In a code-based router of your own, set `trailingSlash: 'preserve'` in `createRouter` so index-tab links type-check cleanly. The scaffolded panel has it.

### `ravand check` rules

`ravand check [dir]` skips `mocks/`, `test/`, test/story files and `*.gen.ts`, and enforces strict architectural rules:

| Rule                   | Enforces                                                                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath`      | Imports only `@bonyad/ravand/{app,router,table,form,layouts,dialog}` and `@bonyad/ui/<name>`                                           |
| `module-import`        | Cross-module, shared (`@/components`, `@/hooks`, `@/utils`) and route-to-module imports use `@/...`; intra-module imports are relative |
| `module-folder`        | Every feature and nested sub-module under `modules/` is a PascalCase folder (`modules/<Feature>/modules/<Sub>/`)                       |
| `route-file`           | Route files export only `Route` (no hooks, components or helper functions)                                                             |
| `page-name`            | Main page is `modules/<Feature>/Page.tsx` (`<Feature>Page`); child pages live in `modules/<Feature>/modules/<Sub>/Page.tsx`            |
| `component-file`       | Every component lives in `components/<Name>/<Name>.tsx` with an `index.ts` barrel export (outside copied `components/ui`)              |
| `http-client`          | Only `modules/<Feature>/api.ts` (or a sub-module `api.ts`) and `modules/API/` call the HTTP client or `fetch`                          |
| `icons`                | No `lucide-react` imports (use `@tabler/icons-react`)                                                                                  |
| `class-utils`          | No `cva`, `clsx`, `tailwind-merge` or `@/lib/utils` outside copied `components/ui`                                                     |
| `escape-reason`        | Deliberate exceptions must include a reason                                                                                            |
| `create-button`        | A list page's "new" button (table, cards, tree, calendar) is `CreateButton`                                                            |
| `mock-worker`          | A panel with MSW mocks has `public/mockServiceWorker.js`                                                                               |
| `enum-labels`          | `z.enum()` in a filter takes the list of values, not the label record given to `options`                                               |
| `filter-options`       | A `z.enum()` filter in `tableSearch` has `options` (value → label), unless it is `hidden` or the page draws its own filters            |
| `package-export`       | Every name imported from `@bonyad/ravand/<module>` exists                                                                              |
| `wrapper`              | A table's parts are inside `<table.AppTable>`, and `form.SubmitButton` inside `<Form>` or `<form.AppForm>`                             |
| `mock-path`            | `api.ts` requests paths matched by MSW handlers with the same prefix (an unmatched path is a suggestion)                               |
| `blank-page`           | A page does not return `null` while waiting for `useQuery` data                                                                        |
| `tab-index`            | A tab layout route has an `index.tsx` (or a `beforeLoad` redirect)                                                                     |
| `utc-day`              | Suggestion: avoid formatting a local `Date` with `toISOString().slice(0, 10)`                                                          |
| `conditional-required` | Suggestion: required schema field rendered only under a condition                                                                      |
| `cell-digits`          | Suggestion: a phone or national ID column in a Persian panel uses `<cell.LtrCell digits />`                                            |
| `error-message`        | Suggestion: `errors.toMessage` shows only an API error's own message                                                                   |
| `vendor-split`         | No `maxSize` in Vite's `codeSplitting` groups                                                                                          |
| `panel-strings`        | A panel in a language other than English or Persian passes translated `strings` and `uiStrings`                                        |

Suggestions are printed after problems and do not fail the check.

To document an intentional exception, add a comment on the line above (or the same line):

```ts
// ravand-escape: legacy webhook endpoint called from custom uploader
const response = await fetch(uploadUrl, { method: 'POST', body })
```

`ravand check` silences that line and reports the total escape count so teams can review exceptions over time.

## Files shipped inside the packages

Even without MCP, agents working inside an app can read the documentation bundled into `node_modules`:

- **`AGENTS.md`**: concise instruction blocks at `node_modules/@bonyad/ui/AGENTS.md` and `node_modules/@bonyad/ravand/AGENTS.md` ready to copy into or reference from your project's `AGENTS.md`.
- **Package `llms.txt` and Markdown docs**: `@bonyad/ui/llms.txt`, `@bonyad/ui/llms-full.txt`, `@bonyad/ui/docs/*`, and the matching exports on `@bonyad/ravand` (`dist/llms.txt`, `dist/docs/fields.md`, `dist/docs/staticData.md`, `dist/docs/recipes/*.md`).
- **Skills**: TanStack Intent skill definitions under `packages/ui/skills/` (`ui-setup`, `ui-components`, `ui-theme`) and `packages/ravand/skills/` (`ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`, `ravand-dialogs`, `ravand-hotkeys`).

## Sketch

Sketch (`apps/sketch`) is a chat-driven prototyping tool for admin panel screens included in the Bonyad repository. A product manager or designer describes a screen in Persian; an agent builds a real interactive prototype with mock data and renders a live preview beside the chat. Stakeholders can point at rendered elements, leave comments, edit copy inline, step through versions and approve—writing a plain `summary.md` of the agreed specification.

**Attribution**: Sketch is based on Sketch by Vigen & Mahdi ([47vigen.com](https://47vigen.com)), released under the MIT license with attribution (see `apps/sketch/LICENSE` and `apps/sketch/NOTICE`, which also document upstream components adapted from `vercel-labs/fx0`, `dyad`, `react-grab`, `shadcn` and `motion-primitives`).

### How Sketch uses Bonyad

- **Real Ravand panels**: the preview frame (`apps/sketch/preview/mini-panel.tsx`) runs a TanStack Router app with `RavandProvider`, `guard()` and `MainLayout`. Each chat writes a demo under `apps/sketch/demos/<chat>/` with `example.tsx` and `files/` (`routes.tsx`, `modules/<Feature>/...`, `mock-api.ts`).
- **MCP-backed agent**: every session connects to both `bonyad-ui` and `bonyad-ravand` MCP servers and can inspect `apps/demo/src`, `packages/ui/src`, `packages/ravand/src` and `docs/`.
- **Automated checks on every write**: Sketch lints generated files (`apps/sketch/server/lint/`) for subpath imports, valid Tabler icons, theme tokens, logical RTL classes, Persian copy and `ravand check` rules, and verifies the live preview in headless Chromium.

### Run Sketch locally

From the Bonyad repository root:

```bash
pnpm install
pnpm build
pnpm --filter @bonyad/sketch exec playwright install chromium
cp apps/sketch/.env.example apps/sketch/.env.local
```

Set `AGENT_BASE_URL`, `AGENT_API_KEY` and `AGENT_MODEL` (any Anthropic-compatible endpoint) in `apps/sketch/.env.local`. Optional settings include `AGENT_EFFORT` (`low`, `medium`, `high`, `xhigh`, `max`) and `FIGMA_TOKEN`. Then start the app:

```bash
pnpm --filter @bonyad/sketch dev
```

The chat shell and API listen on `http://localhost:6010` and the live preview server on `http://localhost:6011`. Chats, snapshots and agent state are stored under `apps/sketch/.sketch/`.

To run Sketch in Docker (Chromium and built MCP servers included) on port `4222` (preview on `4223`):

```bash
docker compose -f apps/sketch/compose.yaml up --build
```

## Related guides

- Start a new UI app in [Build your first screen](/docs/start).
- Wire up Ravand routing, auth and layouts in [Build an admin panel](/docs/panel).
- Follow an incremental rollout plan in [Adopt Bonyad across teams](/docs/adoption).
