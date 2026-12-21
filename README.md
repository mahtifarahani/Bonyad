<div align="center">

<img src="assets/bonyad-logo.svg" width="80" height="80" alt="Bonyad" />

# Bonyad · بنیاد

**The open-source UI and admin panel foundation for bilingual (RTL &amp; LTR) React apps — built on shadcn/ui, Base UI, and TanStack.**

Zero lock-in · First-class Persian inputs · URL-driven lists &amp; reusable forms · AI-native MCP &amp; CLI

[Website](https://bonyad-landing.vercel.app) · [Documentation](https://bonyad-landing.vercel.app/docs) · [npm packages](#packages) · [UI guide](packages/ui/README.md) · [Ravand guide](packages/ravand/README.md) · [Explore the demo](apps/demo)

</div>

---

## Why Bonyad?

Most teams building React admin panels — especially bilingual Persian/English products — hit the same two walls:

1. **Copy-pasted UI drifts across apps.** Copying shadcn/ui into every repository leaves you maintaining diverging forks, fixing RTL bugs repeatedly, and rebuilding Jalali calendars, Persian number/money inputs, and font loading from scratch.
2. **Admin panels either devolve into inconsistency or get trapped by heavy CRUD frameworks.** Hand-rolling every screen means every table handles URL filters differently, forms get duplicated between pages and dialogs, and permissions scatter everywhere — while black-box admin frameworks fight you the moment you need custom behavior.

Bonyad gives teams a **shared, zero-lock-in foundation**: unmodified shadcn/ui components packaged with Persian primitives (`@bonyad/ui`), a thin convention layer over TanStack Router, Query, Table, and Form (`@bonyad/ravand`), and executable CLI/MCP tooling (`@bonyad/ui-mcp`, `@bonyad/ravand-mcp`) so both humans and AI coding assistants ship consistent screens from day one.

## Why adopt this architecture?

- **Zero custom API to learn, zero dead ends.** `@bonyad/ui` _is_ shadcn/ui on Base UI (swap `@/components/ui/<name>` → `@bonyad/ui/<name>`), and `@bonyad/ravand` pre-fills TanStack's own factories without hiding them. Drop down to raw shadcn or raw TanStack anywhere, or eject a single component whenever needed.
- **Declare once, drive the whole panel.** Define a list's filters, sort, and pagination once in a Zod `tableSearch` schema to drive URL state and toolbar controls. Declare `title`, `icon`, `menu`, `tab`, and `permission` once in route `staticData` to drive the sidebar, breadcrumbs, tabs, and route guards.
- **Pages, lists, and forms stay decoupled.** Build a form once and render it on a dedicated route page or inside a responsive `FormDialog` (`Dialog` on desktop, `Drawer` on mobile).
- **Bilingual RTL &amp; LTR by default.** Logical CSS utilities, automatic language-aware fonts (`YekanBakh` for Persian, `Inter` for English), localized accessibility strings, Jalali date pickers, and `raqam`-powered Persian/Arabic/Latin number and Toman money inputs.
- **Architecture enforced by code, not wiki pages.** Scaffold complete feature modules (`list`, `form`, `dialog`, `tabs`) in seconds with `ravand add`, verify clean module boundaries in CI with `ravand check`, and give Claude Code, Cursor, or Codex zero-drift recipes and component search via MCP.

## By the numbers: faster panels, even with budget AI models

Bonyad is built so both human engineers and low-cost coding models ship consistent admin screens without boilerplate or drift.

### Panel build speed & boilerplate reduction

Measured directly against Bonyad's reference panel (`apps/demo`) and CLI scaffolder (`@bonyad/ravand-mcp`):

| Metric                                                          | Measured with Bonyad                                                                      | What it replaces                                                                 |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Full CRUD feature scaffold (`ravand add list form dialog tabs`) | **18 compiling files (~430 lines) in < 1 second**                                         | 30–60+ minutes of manual route, schema, table, form, and dialog wiring           |
| Thin route file (menu, breadcrumbs, guard, URL contract)        | **14–19 lines** (`orders/index.tsx`, `logs/index.tsx`)                                    | Scattered sidebar registries, breadcrumb glue, and manual auth wrappers          |
| Cursor-paginated URL-filtered list page                         | **41 lines** (`Logs/ListPage.tsx`; **118 lines** total module)                            | Custom URL parsing, debounce, skeletons, empty/error states, and cursor controls |
| Offset-paginated list + filters + sort + bulk actions           | **69 lines** (`Orders/ListPage.tsx`)                                                      | Hundreds of lines of ad-hoc table state, filter toolbars, and selection bars     |
| Create / Edit / Detail tabbed pages                             | **16–20 lines** each                                                                      | Repeated page chrome, breadcrumb trails, and permission-checked tab bars         |
| Reuse an existing form in a responsive modal (`FormDialog`)     | **14 lines** (`CreateOrderDialog.tsx`)                                                    | Duplicate modal/drawer state, footer docking, and mobile sheets                  |
| Shared runtime you never maintain                               | **5,205 lines** in `@bonyad/ravand` + **62 components** (55 shadcn/ui + 7 Persian inputs) | Rebuilding tables, forms, RTL, Jalali calendars, and Persian digits per app      |

### AI-native reliability — proven on free & Flash-tier models

Because `@bonyad/ui` keeps standard shadcn/ui + Base UI APIs, `@bonyad/ravand` keeps standard TanStack APIs, and both MCP servers provide real demo recipes plus instant static checks (`ravand check`, `ui_doctor`), **you don't need an expensive frontier model to build clean admin screens**.

Across **6 recorded [Sketch](apps/sketch/README.md) panel builds** running exclusively on **free / low-cost Flash-tier models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) from Persian prompts:

| Sketch metric (Flash / free models)                                 | Recorded result                                                                                                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Working multi-file Ravand panels with green live Chromium preview   | **6 / 6 (100%)** — Orders CRUD, Warehouses CRUD, Token usage dashboard, Discount codes                                                                                         |
| Time to build a complete feature module (8–12 files, 245–523 lines) | **1.6 – 4.4 min** typical (median **~3.6 min**; fastest first green preview in **35 s**)                                                                                       |
| Follow-up UI & behavior edits                                       | **29 – 82 seconds** per turn                                                                                                                                                   |
| Automated error recovery (`ravand check` + lint + preview checks)   | **20 / 20 errors caught & self-healed (100%)**                                                                                                                                 |
| Context lookups via `@bonyad/ui-mcp` & `@bonyad/ravand-mcp`         | **5 – 14 MCP tool calls** per feature (zero hallucinated APIs)                                                                                                                 |
| One-prompt approval example (`deepseek-v4.1-flash:free`)            | Full **Warehouses CRUD** (URL filters, pagination, Jalali `DatePicker` `FormDialog`, `ConfirmButton` delete — 11 files, 451 lines) built & approved in **1 prompt (~4.4 min)** |

## What you can build

| Capability                  | What you get out of the box                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Persian-first &amp; LTR UI  | 55 unmodified shadcn/ui components on Base UI, RTL/LTR theme, YekanBakh, Jalali date &amp; range pickers, Persian number/money inputs |
| URL-driven data panels      | Shareable filters, sorting, and offset/cursor pagination in the URL, with bulk selection, skeletons, empty states, and retry          |
| Reusable forms &amp; modals | 17 TanStack Form fields wired to `@bonyad/ui`, Zod validation, backend error mapping, and one form shared across page and dialog      |
| Navigation &amp; access     | Sidebars, breadcrumbs, document titles, and permission-guarded routes/tabs generated directly from route `staticData`                 |
| Chat-driven prototypes      | Describe a screen in Persian, review a live Ravand preview, and capture the agreed design in [Sketch](apps/sketch/README.md)          |
| Agent &amp; CI tooling      | Bilingual component search, `ui_doctor` setup checks, real demo recipes via MCP, feature scaffolding, and `ravand check` in CI        |

## Packages

Install directly from public npm:

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react
```

| Package              | npm                                                                                                                      | Guide                                   | Why install it                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `@bonyad/ui`         | [![npm](https://img.shields.io/npm/v/@bonyad/ui?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui)                 | [README](packages/ui/README.md)         | 55 shadcn/ui components on Base UI, HeroUI-inspired theme, RTL/LTR support, YekanBakh, and 7 Persian/admin inputs        |
| `@bonyad/ravand`     | [![npm](https://img.shields.io/npm/v/@bonyad/ravand?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand)         | [README](packages/ravand/README.md)     | Zero-lock-in admin panel layer on TanStack Router, Query, Table, and Form — URL tables, forms, layouts, and dialogs      |
| `@bonyad/ui-mcp`     | [![npm](https://img.shields.io/npm/v/@bonyad/ui-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ui-mcp)         | [README](packages/ui-mcp/README.md)     | Zero-drift MCP server for English/Persian component search, examples, and automated `ui_doctor` linting                  |
| `@bonyad/ravand-mcp` | [![npm](https://img.shields.io/npm/v/@bonyad/ravand-mcp?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand-mcp) | [README](packages/ravand-mcp/README.md) | `ravand` CLI (`add` &amp; `check`) plus MCP server with real tested recipes from the demo panel and TSDoc API references |

## Run the repository locally

Run these commands from the repository root. The project uses Node 24 and pnpm 12.18.

```bash
nvm use
pnpm install
pnpm build
```

Run the app you want to explore:

| App          | Command                                  | Local URL                               |
| ------------ | ---------------------------------------- | --------------------------------------- |
| Storybook    | `pnpm storybook`                         | [localhost:6006](http://localhost:6006) |
| Demo panel   | `pnpm --filter @bonyad/demo dev`         | [localhost:5190](http://localhost:5190) |
| Frontend Hub | `pnpm --filter @bonyad/frontend-hub dev` | [localhost:5180](http://localhost:5180) |

Start with Storybook to explore components, or open the demo to try orders, cursor-paginated logs, and permission checks against a mock API. For the chat-driven workflow, follow the [Sketch setup guide](apps/sketch/README.md#run).

## Tech stack

| Area                    | Tools                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Interface               | React · TypeScript · shadcn/ui · Base UI · Tailwind CSS · Tailwind Variants · Tabler Icons |
| Panel workflows         | TanStack Router · Query · Table · Form · Zod                                               |
| Development and testing | Vite · pnpm · Turborepo · Storybook · Vitest · Playwright · axe                            |

## Development

```bash
pnpm test
pnpm check-types
pnpm lint
```

[Architecture](docs/architecture.md) · [Design spec](docs/specs/2026-12-01-bonyad-structure.md) · [Agent instructions](AGENTS.md) · [MCP and AI tooling](docs/ai-guidelines.md)
