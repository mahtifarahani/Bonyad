<div align="center">

<img src="assets/bonyad-logo.svg" width="80" height="80" alt="Bonyad" />

# Bonyad · بنیاد

**Build bilingual (RTL &amp; LTR) apps and admin panels with shadcn/ui and TanStack.**

Open-source UI &amp; admin panel foundation · RTL &amp; LTR · Reusable panel workflows

[Website](https://bonyad-landing.vercel.app) · [npm packages](#packages) · [Read the UI guide](packages/ui/README.md) · [Read the Ravand guide](packages/ravand/README.md) · [Explore the demo](apps/demo)

</div>

---

## Why Bonyad?

An orders panel needs more than a table. It needs filters that survive a reload, forms that work on a page or in a dialog, and controls that handle Persian dates and amounts. Bonyad gives those workflows a shared starting point. The UI keeps shadcn's component API, and Ravand builds on TanStack's own router, query, table, and form APIs.

## What you can build

| Feature                    | What you can do                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Persian-first interfaces   | Use RTL layouts, YekanBakh, Jalali date and date-range pickers, and Persian number and money inputs                          |
| Data-heavy panels          | Put filters, sorting, and pagination in the URL. See offset pagination in Orders and cursor pagination in Logs               |
| Forms and dialogs          | Reuse one form on a dedicated page and in a dialog                                                                           |
| Navigation and permissions | Build sidebars and breadcrumbs from route metadata and guard restricted routes                                               |
| Chat-driven prototypes     | Describe a screen in Persian, review a live Ravand preview, and capture the agreed design in [Sketch](apps/sketch/README.md) |
| Agent-assisted development | Look up components and recipes via MCP, scaffold panel files, and check their structure with the Ravand CLI                  |

## Get started

Run these commands from the repository root. The project uses Node 24 and pnpm 12.18.

```bash
nvm use
pnpm install
pnpm build
```

Run the app you want to explore.

| App          | Command                                  | Local URL                               |
| ------------ | ---------------------------------------- | --------------------------------------- |
| Storybook    | `pnpm storybook`                         | [localhost:6006](http://localhost:6006) |
| Demo panel   | `pnpm --filter @bonyad/demo dev`         | [localhost:5190](http://localhost:5190) |
| Frontend Hub | `pnpm --filter @bonyad/frontend-hub dev` | [localhost:5180](http://localhost:5180) |

Start with Storybook to explore components, or open the demo to try orders, logs, and permission checks against a mock API. For the chat-driven workflow, follow the [Sketch setup guide](apps/sketch/README.md#run).

## Packages

Install directly from public npm:

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react
```

| Package              | npm                                                                                                                      | Docs                                    | What it provides                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@bonyad/ui`         | [![npm](https://img.shields.io/npm/v/@bonyad/ui?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui)                 | [README](packages/ui/README.md)         | shadcn/ui on Base UI, refined modern theme with Tailwind Variants, RTL/LTR support, and Persian inputs |
| `@bonyad/ravand`     | [![npm](https://img.shields.io/npm/v/@bonyad/ravand?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand)         | [README](packages/ravand/README.md)     | TanStack Router, Query, Table, and Form conventions for admin panels built with Bonyad UI              |
| `@bonyad/ui-mcp`     | [![npm](https://img.shields.io/npm/v/@bonyad/ui-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui-mcp)         | [README](packages/ui-mcp/README.md)     | Component search, usage examples, and UI setup checks via MCP                                          |
| `@bonyad/ravand-mcp` | [![npm](https://img.shields.io/npm/v/@bonyad/ravand-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand-mcp) | [README](packages/ravand-mcp/README.md) | Recipes and API references via MCP, plus the `ravand` CLI for scaffolding and structure checks         |

## Tech stack

| Area                    | Tools                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Interface               | React · TypeScript · shadcn/ui · Base UI · Tailwind CSS · Tailwind Variants · Tabler Icons |
| Panel workflows         | TanStack Router · Query · Table · Form                                                     |
| Development and testing | Vite · pnpm · Turborepo · Storybook · Vitest · Playwright · axe                            |

## Development

```bash
pnpm test
pnpm check-types
pnpm lint
```

[Architecture](docs/architecture.md) · [Design spec](docs/specs/2026-12-01-bonyad-structure.md) · [Agent instructions](AGENTS.md) · [MCP and AI tooling](docs/ai-guidelines.md)
