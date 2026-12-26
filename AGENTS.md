# Bonyad: agent instructions

Bonyad is an open-source UI and admin panel foundation for React apps in any language, RTL or LTR.
Language and reading direction are set separately; English and Persian texts are built in, and
Persian gets extra care (Jalali calendar, numbers in words, YekanBakh). Its packages:

- `@bonyad/ui`: shadcn on Base UI with a HeroUI-inspired theme.
- `@bonyad/ravand`: the TanStack panel layer.
- An MCP server for each package.

The design source of truth is `docs/specs/2026-12-01-bonyad-structure.md`. Read it before changing
a public API.

## Layout

- `packages/ui`: `@bonyad/ui`. See `packages/ui/README.md`.
  - `src/components/ui/`, `src/hooks/`, `src/styles/globals.css`, `src/styles/shadcn.css`: GENERATED
    by `pnpm shadcn:sync`. Never edit them by hand.
  - `src/components/bonyad/`: Bonyad's additions, written in shadcn's style (`value` /
    `onValueChange`, props go to the focusable element, tests next to each file), including
    `locale.tsx` (`LocaleProvider`, `useLocale`).
  - `src/lib/locale.ts`: locale-driven formatting (`createFormatters`, `localeDirection`,
    `resolveLocale`, `moneyUnit`, `toLatinDigits`, ISO date helpers) for any BCP 47 locale.
  - `src/lib/persian.ts`: Persian-only helpers (always `fa-IR`: Persian digits, numbers, money,
    numbers in words, and Jalali dates).
  - `src/styles/theme.css`: the only brand file.
  - `patches/`: fixes applied after generation. Each one says why it exists.
- `apps/storybook`: Storybook 10, with separate Direction and Locale toolbars. `src/examples` and
  `src/stories/ui` are GENERATED from shadcn's official examples. `src/stories/bonyad` is
  hand-written, with Persian content and fixed dates (`fixtures.ts`).
  - `shadcn:sync` also writes the same examples in English to `apps/landing/src/docs/examples`
    (GENERATED), which the docs' live previews run.
  - The docs' languages: English guides are `apps/landing/content/*.md`, and each folder there
    (`content/<code>/`) is a translation: the guides, plus `reference.json` for the generated
    reference. A changed paragraph shows English until it is translated;
    `node scripts/docs.mjs --check <code>` (in `apps/landing`) lists what is missing.
  - `tests/a11y.spec.ts`: axe on every story, against the ratchet in `tests/a11y-baseline.json`.
    New stories must pass with no baseline entry.
  - `tests/interactions.spec.ts`: keyboard behaviour in real Chromium (what jsdom can't do).
  - `tests/visual.spec.ts`: screenshots against Linux baselines.
- `packages/ravand`: `@bonyad/ravand`. See `packages/ravand/README.md`. One subpath per module
  (`app`, `router`, `table`, `form`, `layouts`, `dialog`), each re-exported only through its
  `index.ts`. Dependencies point one way: `form → dialog → app`, `layouts → router → app`.
  - Every public component or hook has its own folder `<Name>/<Name>.tsx` + `<Name>.test.tsx`.
  - `form/fields/<Name>`: one field per `@bonyad/ui` input, named after it (`field.Input`,
    `field.DatePicker`), all rendering shadcn's Field markup through `FieldFrame`.
  - Ravand imports UI only from `@bonyad/ui/<name>` and never re-implements a shadcn component.
- `apps/demo`: a full panel on an MSW mock API (`src/mocks`): orders (offset list, board, bulk
  delete, tabs, form page, form dialog), returns (a queue in three panes), discounts (a long form),
  customers, products, logs (cursor list), reports (denied), settings (route tabs, team, roles), login
  and notifications. Its data ends today on every visit (`src/mocks/db.ts`). Uses thin
  `routes/(app)/<feature>/…` files, behaviour in recursive `modules/<Feature>/` (`Page.tsx`,
  `modules/<Sub>/Page.tsx`, `api.ts`, `schemas.ts`, `components/<Name>/<Name>.tsx` + `index.ts`),
  `@/` for `src/`. Keep route files in folders: a flat `orders.new.tsx` without an `orders.tsx`
  layout hits a router-plugin generator bug.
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
- `tooling/smoke`: packs the packages and installs them in empty Vite, panel and Next.js apps.
- `packages/{ui,ravand}/AGENTS.md` and `skills/`: shipped to apps. Keep them short and true.

## Commands (Node 24: `nvm use`; pnpm 12.18 via `packageManager`)

- `pnpm build` · `pnpm test` · `pnpm check-types` · `pnpm lint` (oxlint + oxfmt --check) ·
  `pnpm lint:fix`
- `pnpm shadcn:sync`: regenerate the raw shadcn files. `pnpm shadcn:check` is the CI drift check.
- `pnpm storybook`: Storybook on http://localhost:6006.
- `pnpm --filter @bonyad/frontend-hub dev`: the docs hub on http://localhost:5180.
- `pnpm --filter @bonyad/sketch dev`: Sketch on http://localhost:6010 (preview on 6011; needs
  `apps/sketch/.env.local` and `pnpm build` for the MCP servers).
- Each site deploys with `docker build -f apps/<app>/Dockerfile .` from the repository root.
- `pnpm dev` / `pnpm --filter @bonyad/demo dev`: the demo panel on http://localhost:5190. It runs the
  ui and Ravand sources directly; there is no watch build of the packages.
- `pnpm --filter @bonyad/demo build && pnpm --filter @bonyad/demo test:e2e`: the panel end to end
  (every recipe + axe) in Chromium.
- `pnpm api:check` / `pnpm api:update`: the public types against `packages/{ui,ravand}/api.snapshot.txt`
  (after `pnpm build`). `pnpm smoke`: the fresh-install tests.
- `pnpm test:storybook`: build Storybook, then run axe on every story.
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
  itself (`src/styles/phone-drawer.css`, `PhoneDrawerGrip`, `patches/viewport-phone-drawer.patch`), so
  apps use the normal components and never swap or position them by hand. A new overlay component must
  render `<PhoneDrawerGrip />` first in its popup. Only tooltips, hover cards and toasts are exempt.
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
