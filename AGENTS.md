# Bonyad: agent instructions

Bonyad is an open-source UI and admin panel foundation for React apps in any language, RTL or LTR.
Language and reading direction are set separately; English and Persian texts are built in, and
Persian gets extra care (Jalali calendar, numbers in words, YekanBakh). Its packages:

- `@bonyad/ui`: shadcn on UI SDK (`@ui-sdk/react`) with a HeroUI-inspired theme.
- `@bonyad/ravand`: the TanStack panel layer.
- `@bonyad/agent`: real UI inside an AI assistant's chat (not published yet).
- An MCP server for `ui` and one for `ravand`.

The design source of truth is `docs/specs/2026-12-01-bonyad-structure.md`. Read it before changing
a public API.

## Layout

- `packages/ui`: `@bonyad/ui`. See `packages/ui/README.md`.
  - `src/components/ui/`, `src/hooks/`, `src/styles/globals.css`, `src/styles/shadcn.css`: GENERATED
    by `pnpm shadcn:sync`. Never edit them by hand.
  - `src/components/bonyad/`: Bonyad's additions, written in shadcn's style (`value` /
    `onValueChange`, props go to the focusable element, tests next to each file), including
    `locale.tsx` (`LocaleProvider`, `useLocale`).
  - `src/styles/theme.css`: the only brand file.
  - `patches/`: fixes applied after generation. Each one says why it exists.
- `apps/storybook`: Storybook 10, with separate Direction and Locale toolbars. `src/examples` and
  `src/stories/ui` are GENERATED from shadcn's official examples. `src/stories/bonyad` is
  hand-written, with Persian content and fixed dates (`fixtures.ts`).
  - `shadcn:sync` also writes the same examples in English to `apps/landing/src/docs/examples`
    (GENERATED), which the docs' live previews run.
  - `tests/a11y.spec.ts`: axe on every story, with no exceptions.
- `apps/landing`: the public site and its docs, in several languages. Read `apps/landing/AGENTS.md`
  before changing it.
- `packages/ravand`: `@bonyad/ravand`. See `packages/ravand/README.md`. One subpath per module
  (`app`, `router`, `table`, `form`, `layouts`, `dialog`, `agent`), each re-exported only through its
  `index.ts`. Dependencies point one way: `form → dialog → app`, `layouts → router → app`, `agent → table, router, app`.
  - `agent/createPanelAgent` lets an app's assistant work the page. A new control that saves, sends or
    deletes carries `data-agent-confirm`; a new field passes `agent` to `FieldFrame`.
  - Every public component or hook has its own folder `<Name>/<Name>.tsx` + `<Name>.test.tsx`.
  - `form/fields/<Name>`: one field per `@bonyad/ui` input, named after it (`field.Input`,
    `field.DatePicker`), all rendering shadcn's Field markup through `FieldFrame`.
  - Ravand imports UI only from `@bonyad/ui/<name>` and never re-implements a shadcn component.
- `packages/agent`: `@bonyad/agent`, the tool that lets an app's own AI assistant show `@bonyad/ui` in its
  chat. See `packages/agent/README.md`. The model only names sources; the app loads the data. Its schema
  stays within what strict hosts take (a test checks it). `"private": true` until the owner publishes it.
- `apps/demo`: a full panel on an MSW mock API, and the source of the recipes. Read
  `apps/demo/AGENTS.md` before changing it.
- `apps/sketch`: Sketch, the chat-driven prototyping tool (based on Sketch by Vigen, 47vigen.com:
  keep that attribution). Its own app on ui and Ravand: an Agent SDK server (`server/`), a preview
  where every demo is a Ravand panel (`preview/mini-panel.tsx`, demos in `demos/<chat>/`), lint of
  Bonyad's rules plus `ravand check`. See `apps/sketch/README.md`.
- `apps/frontend-hub`: the docs site (English, LTR). Every page reads repository files: the wiki
  renders `packages/*/README.md` and `docs/*.md`, and the Ravand page shows the demo's files with
  `?raw`. When you change a README, a guideline or a recipe, the site follows by itself.
- `docs/`: guidelines (`architecture`, `component-guidelines`, `styling-guidelines`,
  `accessibility`, `testing`, `storybook-guidelines`, `ravand-guidelines`, `page-ideas`,
  `ai-guidelines`),
  `specs/`, `research/`.
- `packages/ui-mcp`, `packages/ravand-mcp`: the MCP servers (and the `ravand` CLI, whose scaffold
  and check live in `packages/ravand-mcp/src/core`). They serve `data/knowledge.json`, built by
  `tooling/knowledge` from the packages' source. See `docs/ai-guidelines.md`.
- `tooling/knowledge`: reads the packages and writes `knowledge.json`, `llms.txt` and `docs/*.md`
  (into `packages/{ui,ravand}/dist` on build). Every public export needs TSDoc with an `@example`;
  recipes are listed in `apps/demo/recipes.json`.
- `tooling/evals`: frozen agent tasks on a copy of its own small panel (`app/`), graded by tsc, `ravand check`,
  `ui_doctor` and assertions. Never change a recorded task; add a new id.
- `packages/{ui,ravand}/AGENTS.md` and `skills/`: shipped to apps. Keep them short and true.

## Commands (Node 24: `nvm use`; pnpm 12.18 via `packageManager`)

- `pnpm shadcn:sync`: regenerate the raw shadcn files. `pnpm shadcn:check` is the CI drift check.
- `pnpm storybook`: Storybook on http://localhost:6006.
- `pnpm --filter @bonyad/frontend-hub dev`: the docs hub on http://localhost:5180.
- `pnpm --filter @bonyad/sketch dev`: Sketch on http://localhost:6010 (preview on 6011; needs
  `apps/sketch/.env.local` and `pnpm build` for the MCP servers).
- The demo, docs hub, Sketch and Storybook deploy with `docker build -f apps/<app>/Dockerfile .` from
  the repository root; the landing deploys on Vercel (`apps/landing/vercel.json`).
- `pnpm --filter @bonyad/demo dev`: the demo panel on http://localhost:5190. It runs the ui and Ravand
  sources directly; there is no watch build of the packages. `pnpm dev` starts every app.
- `pnpm --filter @bonyad/demo build && pnpm --filter @bonyad/demo test:e2e`: the panel end to end
  (every recipe + axe) in Chromium.
- `pnpm api:check` / `pnpm api:update`: the public types against `packages/{ui,ravand}/api.snapshot.txt`
  (after `pnpm build`). `pnpm smoke`: the fresh-install tests.
- `pnpm test:visual:baselines`: record the Linux screenshot baselines (needs Docker).
- `pnpm --filter @bonyad/ravand-mcp exec ravand check ../../apps/demo`: the structure check
  (after `pnpm build`). `test:scaffold` proves `ravand add` output compiles.
- `pnpm --filter @bonyad/evals sanity` / `baseline`: the eval tasks' self-checks (after `pnpm build`).
- This repo's `.mcp.json` runs both MCP servers from `dist/` (after `pnpm build`).

## Rules

- **ui is shadcn.** Use shadcn's names, props and markup. Import components as `@bonyad/ui/<name>`.
  Never hand-edit a generated file. To change one:
  1. Change `shadcn.lock.json`, the codemod in `scripts/sync-shadcn.mjs`, or add a patch.
  2. Run `pnpm shadcn:sync`.
- **Class names:** `tv` and `cn` from `tailwind-variants`. Never cva, clsx, `cn` from
  `@/lib/utils`, or the `cn` package.
- **Icons:** Tabler (`@tabler/icons-react`).
- **Theme:** brand colours live only in `theme.css`, as `primary` and `secondary`. Status
  colours are `success`, `warning`, `info` and `destructive`, by meaning only (`COLOUR_USES` in
  `tooling/knowledge/ui.mjs`). `Button`, `Badge` and `Alert` take them as `color`, apart from
  shadcn's `variant` (the shape); both read the `tone-*` utilities in `theme.css`.
- **Language and direction:** language (`LocaleProvider`, `<html lang>`) and reading direction
  (`DirectionProvider`, `<html dir>`) are separate. Use logical classes only (`ms-`, `ps-`,
  `start-`, `end-`), never `ml-`/`left-`. Never pick a text, digit, currency or calendar from the
  reading direction. Any new built-in component text goes into `UiStrings` (`packages/ui/src/lib/ui-strings.tsx`)
  or `RavandStrings` (`packages/ravand/src/app/strings.ts`) in both English and Persian.
- **Phone (below 768px): every overlay is a drawer** at the bottom of the screen: menus, selects,
  comboboxes, popovers, date pickers, dialogs, confirms, sheets and the sidebar. `@bonyad/ui` does it by
  itself (`src/styles/phone-drawer.css` and `bonyad/shared/phone-drawer.tsx`), so apps use the normal
  components and never swap or position them by hand. A new overlay component passes
  `presentation={usePhoneDrawer() ? 'sheet' : …}` to UI SDK, or wraps its popup's children in
  `withPhoneDrawerGrip` where UI SDK has no sheet. Only tooltips, hover cards, toasts and
  `TriggerMenu` (its list stays at the caret, over the keyboard) are exempt.
- **Keep it simple:** build only what a real page needs, with no speculative options. A helper
  enters Ravand when three pages repeat it.
- **Ravand exposes TanStack.** Hooks and options are TanStack's (`useAppForm`, `createTableHook`,
  route `staticData`); never hide them, and never add globals or singletons.
- **Pages, lists and forms stay separate.** `PageLayout` is chrome, a form is only a form (it
  works on a page and in `FormDialog`). Never build a component that is both a page and a form.
- **Public API:** `docs/versioning.md` says what is public. A meant change updates the API snapshot; a
  breaking one needs a `BREAKING CHANGE:` footer. Components that use hooks or pass functions start
  with `'use client'`, so `@bonyad/ui` works from server components.
- **Commits:** Conventional Commits (commitlint). They drive semantic-release, and all published
  packages share one version.
- **Dependencies:** use the latest stable versions.
