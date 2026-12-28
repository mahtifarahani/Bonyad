# @bonyad/ui-mcp

[![npm version](https://img.shields.io/npm/v/@bonyad/ui-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui-mcp)
[![license](https://img.shields.io/npm/l/@bonyad/ui-mcp)](https://github.com/mahtifarahani/Bonyad)

**Give your AI coding assistant exact, zero-drift knowledge of `@bonyad/ui` — plus an automated `ui_doctor` linter for RTL and LTR apps in any language.**

[Website](https://bonyad-landing.vercel.app) · [AI & Agents Guide](https://bonyad-landing.vercel.app/docs/agents) · [@bonyad/ui](https://www.npmjs.com/package/@bonyad/ui) · [GitHub](https://github.com/mahtifarahani/Bonyad)

---

## Which packages do you need?

`@bonyad/ui-mcp` is a dev tool for your AI coding assistant (plus the `bonyad-ui doctor` CLI) used beside `@bonyad/ui`. It does not replace `@bonyad/ui`, is never imported by your app, and does nothing until you add it to your assistant's MCP config. Two packages go into the app, and two are dev tools for whoever writes the code. All four share one version number; keep them on the same one.

| Package                                                                  | What it is                                                                                                                                | Where                                             | When                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| [`@bonyad/ui`](https://www.npmjs.com/package/@bonyad/ui)                 | The components (shadcn on UI SDK), theme, languages                                                                                       | App dependency                                    | Always: start here                              |
| [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand)         | Completes `@bonyad/ui` for admin panels: routes, tables, forms, layouts, dialogs on TanStack                                              | App dependency, on top of `@bonyad/ui` (required) | When you build a panel                          |
| **`@bonyad/ui-mcp`**                                                     | Teaches an AI assistant `@bonyad/ui`, and checks its work (`ui_doctor` / `bonyad-ui doctor`)                                              | Assistant's MCP config, never imported by the app | With `@bonyad/ui`, when you use an AI assistant |
| [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) | Teaches an AI assistant `@bonyad/ravand` with tested recipes; also the `ravand` CLI (`ravand add`, `ravand check`), useful without AI too | MCP config; dev dependency for the CLI            | With `@bonyad/ravand`                           |

Two paths:

1. **A site or app:** `@bonyad/ui` + `@bonyad/ui-mcp`
2. **An admin panel:** `@bonyad/ui` + `@bonyad/ravand` + `@bonyad/ui-mcp` + `@bonyad/ravand-mcp`

For a site or app:

```bash
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
pnpm add -D tailwindcss @tailwindcss/vite
```

Add `@bonyad/ui-mcp` to your AI assistant's MCP config (your app runs without it, and installing it alone does nothing until it is configured):

```bash
# Claude Code
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
```

Building an admin panel with [`@bonyad/ravand`](https://www.npmjs.com/package/@bonyad/ravand)? Add **both** servers — each MCP server covers one package, and `@bonyad/ravand-mcp` does not contain the UI components:

```bash
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

---

## Why install `@bonyad/ui-mcp`?

Even top coding models make predictable mistakes when building UI with `@bonyad/ui`:

- Reaching for Radix's `asChild` instead of the `render` prop.
- Importing from `@/components/ui/button`, a root barrel `@bonyad/ui`, or `lucide-react` instead of `@bonyad/ui/<name>` and `@tabler/icons-react`.
- Writing physical CSS classes (`ml-4`, `left-2`, `text-left`) that break RTL layouts instead of logical classes (`ms-4`, `start-2`, `text-start`).
- Hand-rolling a date or currency input when `@bonyad/ui/date-picker` and `@bonyad/ui/money-input` (raqam) already exist.
- Adding `cva`, `clsx`, or arbitrary hex colors instead of `tailwind-variants` (`tv`, `cn`) and theme tokens.

`@bonyad/ui-mcp` eliminates those errors by giving Claude Code, Cursor, Windsurf, Codex, and any [Model Context Protocol (MCP)](https://modelcontextprotocol.io) client direct, read-only access to the real component catalog, variants, examples, and an automated codebase checker.

## Why adopt it in your workflow?

- **Zero drift, works completely offline:** The server ships a compiled `knowledge.json` snapshot built straight from `@bonyad/ui`'s source code, shadcn examples, theme tokens, and TSDoc — no Bonyad repo checkout or network access required.
- **Search in English or Persian:** Ask for `"انتخاب تاریخ"`, `"مبلغ تومان"`, or `"searchable multi-select"` and get ranked components, helpers, exact import paths, and usage examples.
- **Automated review before you commit (`ui_doctor`):** Audits your app's setup, stylesheet imports, `dir="rtl"`/`"ltr"`, `DirectionProvider` / `LocaleProvider`, icon library, logical RTL classes, and color tokens in one tool call.
- **Runs locally or hosted for your whole team:** Launch on demand with `pnpm dlx` over stdio, or deploy the stateless Streamable HTTP binary once for your engineering org.

---

## Proven with free & low-cost AI models

When paired with `@bonyad/ravand-mcp` in [Sketch](https://github.com/mahtifarahani/Bonyad/tree/main/apps/sketch), `@bonyad/ui-mcp` lets even **free / Flash-tier models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) build accessible RTL Persian admin UI without hallucinating components or breaking layout:

| Metric (6 recorded Sketch panel builds on Flash / free models) | Measured result                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Working RTL Persian admin panels with green live preview       | **6 / 6 (100%)** (8–12 files, 245–523 lines per feature)                                                            |
| Typical build time from a Persian prompt                       | **1.6 – 4.4 min** (fastest first green preview in **35 seconds**; follow-up edits in **29–82 seconds**)             |
| Lint & UI errors caught and self-healed automatically          | **20 / 20 (100%)** — invalid Tabler icon names, disallowed imports, and UI copy issues fixed autonomously           |
| Grounded catalog searchable in English & Persian               | **80 components** (54 shadcn/ui + 26 Bonyad additions), theme tokens, and `locale` / `persian` formatting utilities |

---

## Quick setup

### Add to your MCP client (Claude Code, Cursor, Codex, etc.)

Installing `@bonyad/ui-mcp` does nothing by itself until it is registered in your assistant's MCP config. For Claude Code:

```bash
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
# For a Ravand admin panel, add bonyad-ravand too:
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

For Cursor, Windsurf, Codex, or `.mcp.json` (include `bonyad-ravand` as well when building a Ravand panel):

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

Or install it locally as a devDependency to pin it to the exact version of `@bonyad/ui` (and run `bonyad-ui doctor` from your repo):

```bash
pnpm add -D @bonyad/ui-mcp
```

Then point your MCP config to `"command": "pnpm", "args": ["exec", "bonyad-ui-mcp"]`.

---

## Available MCP tools

All tools are read-only (`readOnlyHint: true`) and return both human-readable text and structured data where applicable.

| Tool                 | What it does                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ui_find_component`  | Search for components and helpers (`persian`, `theme`) in **English or Persian** (`need` or batched `needs[]`, 1–10). Says when there is no such component and names its building blocks; a guess is marked weak                                                                                                                                                                                                               |
| `ui_get_component`   | Returns exact import path, `tv` variants, `data-slot` parts, props, and shadcn/Bonyad examples. Supports batching (`names[]`, 1–10), `detail` (`compact`, `examples`, `full`), `persian`, and `theme`                                                                                                                                                                                                                          |
| `ui_list_components` | Lists all 54 shadcn components, Bonyad additions, and helper pages grouped by category; filterable by `kind` and `category`, with optional `includeRules`                                                                                                                                                                                                                                                                      |
| `ui_doctor`          | Audits an app directory for setup and convention issues (dependency, stylesheet, `dir`, providers, subpath imports, Tabler icons and names that don't exist, logical RTL classes, theme colors, names a subpath doesn't export, Latin digits in Persian text, bar charts drawn with CSS, icon-only buttons without a name, parts inside the wrong overlay or without their group). Input: `appDir`, optional `srcDir`, `files` |

A long answer stops at a whole component, near 12 kB, and ends with the exact call for the rest.

### Typical agent workflow

1. **Discover:** `ui_find_component({ "needs": ["تاریخ شمسی", "مبلغ تومان", "confirmation modal"] })`
2. **Inspect:** `ui_get_component({ "names": ["date-picker", "money-input", "alert-dialog"], "detail": "examples" })`
3. **Verify:** `ui_doctor({ "appDir": "/abs/path/to/app" })` after writing UI code to catch RTL, icon, or import mistakes immediately.

### `ui_doctor` input

| Parameter | Required | Meaning                                                                                                                                         |
| --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `appDir`  | yes      | Absolute path of the app: the folder with `package.json`.                                                                                       |
| `srcDir`  | no       | The source folder, relative to `appDir` or absolute (`"app"`, `"client/src"`). Default: `src` if it exists, else `app` (React Router, Next.js). |
| `files`   | no       | Lint only these source files (relative to `appDir`); the setup checks still run.                                                                |

```json
{ "appDir": "/home/me/shop", "srcDir": "app", "files": ["app/routes/home.tsx"] }
```

The document's direction comes from `<html dir>` in `index.html`, or, without one, from the `<html>` a root component renders (`app/root.tsx`, `app/layout.tsx`). A `<DirectionProvider direction="ltr">` beside a provider that follows it (an LTR code block or JSON viewer in an RTL app) is a deliberate region and is not reported. Physical classes (`ml-2`, `text-left`) are reported only where classes are written (`className`, `class`, `…ClassName` props, `tv()`, `cn()`, `clsx()`), never in copy, labels, messages, URLs or comments.

---

## `bonyad-ui doctor` (CLI)

The same check on the command line, for people and CI:

```bash
pnpm exec bonyad-ui doctor                     # the app in the current folder
pnpm exec bonyad-ui doctor apps/shop --src-dir app
pnpm exec bonyad-ui doctor --file src/Page.tsx # lint one file (setup checks still run)
pnpm exec bonyad-ui doctor --json > doctor.json
pnpm dlx --package=@bonyad/ui-mcp bonyad-ui doctor --help
```

| Option            | Meaning                                                              |
| ----------------- | -------------------------------------------------------------------- |
| `[dir]`           | The app folder (with `package.json`). Default: `.`                   |
| `--src-dir <dir>` | The source folder, relative to `dir`. Default: `src`, else `app`     |
| `--file <path>`   | Lint only this file, relative to the current folder (repeatable)     |
| `--json`          | Print `{ errors, warnings, findings }`, the tool's structured output |
| `-h`, `--help`    | Show the usage                                                       |

Exit codes: `0` without errors (warnings do not fail), `1` with errors, `2` on a usage error.

---

## Hosted HTTP mode

Run a stateless Streamable HTTP MCP server for shared team setups or CI/web agents:

```bash
PORT=3939 MCP_PATH=/mcp npx bonyad-ui-mcp-http
```

- **Endpoint:** `POST /mcp` (configurable via `MCP_PATH`, 1 MB body limit)
- **Health check:** `GET /health`
- **Security:** The HTTP binary does not implement authentication — place it behind TLS and your organization's auth proxy.

## Programmatic API

`@bonyad/ui-mcp` also exports its core utilities for custom scripts, CLIs, or lint integrations:

- `@bonyad/ui-mcp/doctor` — run project setup and UI convention checks programmatically: `doctor(appDir, { srcDir, files })`
- `@bonyad/ui-mcp/lint` — lint source snippets for Bonyad UI rules (icons, classes, tokens)
- `@bonyad/ui-mcp/search` — search the bundled `@bonyad/ui` knowledge index
