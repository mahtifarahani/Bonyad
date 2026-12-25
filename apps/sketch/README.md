# Sketch

**Based on Sketch by Vigen & Mahdi ([47vigen.com](https://47vigen.com)).** MIT with attribution: see
[`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).

Sketch is a chat-driven prototyping tool for admin panel screens. A product person
describes a screen in Persian; an agent writes a real demo with mock data and a live preview renders
it beside the chat. The person points at elements, comments, edits text in place, steps back through
versions and approves. Approval writes a plain `summary.md` of what was agreed.

In Bonyad, Sketch is its own private app, built on the packages rather than inside them:

- **Demos are Ravand panels.** The preview frame (`preview/mini-panel.tsx`) is a TanStack Router app
  with `RavandProvider`, `guard()` and `MainLayout` (with `CommandPalette`, `ThemeToggle` and the
  mobile bottom navigation), shaped like `apps/demo`. A demo lives in `demos/<chat>/`: `example.tsx`
  renders `<MiniPanel routes={routes} />`, and `files/` is the app's `src/` (`@/` points to it):
  `routes.tsx`, `modules/<Feature>/…`, `mock-api.ts`.
- **The agent builds what `apps/demo` shows** (`server/agent/instructions.ts`): lists, forms, form
  dialogs, detail tabs, dashboards and settings pages, the «new» key, light and dark. `apps/demo`
  switches between Persian and English while a generated demo uses one language, so the agent drops
  the demo's language switcher when it copies a file.
- **The agent reads Bonyad's docs.** Each session gets the `bonyad-ui` and `bonyad-ravand` MCP servers
  (recipes, API, components) and may read `apps/demo/src`, `packages/ui/src`, `packages/ravand/src`
  and `docs/`.
- **The shell looks like a Ravand panel.** One header (sidebar toggle, the screen's own row, search,
  language and theme) beside shadcn's sidebar, as in `MainLayout`. The interface is English by
  default or Persian (`src/lib/i18n.ts`: `tx(fa, en)`, kept per browser under `sketch.locale`;
  `VITE_SKETCH_LOCALE=fa` makes Persian the default, which the tests use). A chat keeps the
  language it was created in (`ChatMeta.locale`): in an English chat the agent writes its notes and
  questions in English. The panel has the chat's language too (`<MiniPanel locale="en">` is an
  English, left-to-right one), unless the person names another: "the UI is in Persian" in an
  English chat builds a Persian panel.
- **Every write is checked** against Bonyad's rules (`server/lint/`): imports by subpath and only the
  packages Ravand builds on (`server/lint/provenance.ts`), Tabler icons that exist, theme tokens
  only, logical classes, Persian copy, and `ravand check` on `files/`.

## Run

1. From the repository root: `pnpm install`, `pnpm build` (the MCP servers run from `dist/`), then
   `pnpm --filter @bonyad/sketch exec playwright install chromium`.
2. Copy `.env.example` to `.env.local`; set `AGENT_BASE_URL`, `AGENT_API_KEY` and `AGENT_MODEL`
   (any Anthropic-compatible endpoint). `AGENT_EFFORT` (low, medium, high, xhigh, max) is the
   default reasoning effort for models that support it; each person can still change it.
   `FIGMA_TOKEN` is optional.
3. `pnpm --filter @bonyad/sketch dev`: the shell and API on http://localhost:6010, the preview on 6011.

`SKETCH_PORT`, `SKETCH_PREVIEW_PORT`, `SKETCH_MAX_ACTIVE` (default 3), `SKETCH_STATE_DIR`,
`SKETCH_DEMOS_DIR`, `SKETCH_BROWSER_CHANNEL` / `SKETCH_BROWSER_EXECUTABLE` and `SKETCH_DEBUG_INIT=1`
behave as their names say. Chats, snapshots and SDK state live under `.sketch/`.

## Test

- `pnpm --filter @bonyad/sketch test`: unit tests.
- `pnpm --filter @bonyad/sketch test:e2e`: integration and browser tests with the fake model
  (`scripts/fake-model.ts`, no LLM). Its BUILD scenario replays `tests/fixtures/build`, a finished
  coupons list built with Ravand; `tests/fixtures/selection` is a two-tab Ravand page (card, form,
  table, dialog, confirm, tooltip) for selection and text edits. Run it alone: `ops.test.ts` counts
  CLI processes. `SKETCH_E2E_PORT_BASE` moves its ports.
- `tests/e2e/a11y.test.ts`: axe on the shell (start screen, a built chat, command palette, settings
  menu, metrics), as `apps/demo` does for the panel. Every screen must have no violations. The preview
  frame is the demo's own page, checked by `check_preview`.

## Docker

From the repository root, `docker build -f apps/sketch/Dockerfile .` builds a local image (Chromium
included; the MCP servers are built into `dist/`). `docker compose -f apps/sketch/compose.yaml up
--build` runs it on http://127.0.0.1:4222 (preview on 4223) with `apps/sketch/.env.local`, and keeps
chats and demos in the `data` volume.

## Where to start reading

`server/chats/runner.ts` → `server/agent/sdk.ts` → `server/tools/sdk-tools.ts` →
`server/preview/browser.ts` → `preview/mini-panel.tsx` → `src/chat/`. `docs/sdk-findings.md` lists
Agent SDK behaviours to know before changing the agent loop.

## Status

The server, agent wiring, lint and preview run on Bonyad. The chat shell (`src/`) runs on
`@bonyad/ui` (components, chart, theme, Tabler icons, `tv`/`cn`), TanStack Router (`src/app.tsx`)
and TanStack Query (`src/lib/queries.ts`), with Ravand's app layer as in any panel:
`RavandProvider`, `createQueryClient`, `useTheme` (kept under `sketch.theme`), and TanStack Hotkeys
for every shortcut (`src/lib/shortcuts.ts`), so the `?` dialog lists them. Its own pieces with no
shadcn equivalent live in `src/components/<Name>/`. The end-to-end tests and
their fixtures run on the Ravand preview and the Bonyad shell.
