# AI layer

Agents get the same knowledge people do, from the same source. Nothing here is written twice.

## Where the knowledge comes from

`tooling/knowledge` reads the packages and writes one manifest per package:

| Package          | Read from                                                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@bonyad/ui`     | `src/components/{ui,bonyad}` (exports, `tv` variants, `data-slot` parts), `shadcn.lock.json`, shadcn's descriptions (`tooling/knowledge/shadcn-components.json`), the generated Storybook examples, the additions' TSDoc and stories, `lib/locale.ts`, `lib/persian.ts`, `theme.css` |
| `@bonyad/ravand` | every module's `index.ts`, followed to each export's declaration (signature + TSDoc + `@example`), `apps/demo/recipes.json` and the demo files it lists, `docs/ravand-guidelines.md`                                                                                                 |

From a manifest it renders `llms.txt` (index), `llms-full.txt` and `docs/*.md`.

shadcn's examples are cleaned on the way (`cleanShadcnExample`: style-switcher classes, Next.js
imports, remote photos, "asChild" titles). What a generated file can't say about itself is in
`HAND_WRITTEN` (`tooling/knowledge/ui.mjs`), and `MAIN_EXAMPLE` picks the example a page shows. Keep
pages short: an agent asks for ten in one call, and an answer stops at 12 kB (about five components)
with the exact call for the rest. The type checker reads the props that come from UI SDK
(`tooling/knowledge/types.mjs`).

| Output                                         | Built by                         | Used by                       |
| ---------------------------------------------- | -------------------------------- | ----------------------------- |
| `packages/{ui,ravand}/dist/{llms.txt,docs/…}`  | the package's `build`            | agents reading `node_modules` |
| `packages/{ui,ravand}-mcp/data/knowledge.json` | the MCP package's `build`/`test` | the MCP servers               |
| `apps/frontend-hub` recipes                    | Vite (`recipes.json` + `?raw`)   | the hub's Ravand page         |

So: **write TSDoc with an `@example` on every public export, and keep recipes in
`apps/demo/recipes.json`.** `tooling/knowledge`'s tests fail when a component has no description, an
addition has no example or story, or a Ravand function has no TSDoc.

## What ships in the packages

- `AGENTS.md`: a short block an app copies into its own `AGENTS.md`.
- `skills/<name>/SKILL.md`: TanStack Intent format (`name`, `description`, `metadata`, `requires`,
  `sources`). pnpm lists them on install (`pnpm approve`). ui: `ui-setup`, `ui-components`,
  `ui-theme`. Ravand: `ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`,
  `ravand-dialogs`, `ravand-hotkeys`, which `require` TanStack's own skills.
- `dist/llms.txt`, `dist/llms-full.txt`, `dist/docs/`, `dist/knowledge.json` (also as package
  exports: `@bonyad/ui/llms.txt`, …).

Skills are hand-written and short: when to use what, the shape of the code, the common mistakes.
Anything that lists APIs comes from the manifest instead.

## MCP servers

`@bonyad/ui-mcp` (`ui_list_components`, `ui_get_component`, `ui_find_component`, `ui_doctor`) and
`@bonyad/ravand-mcp` (`ravand_find`, `ravand_list_recipes`, `ravand_get_recipe`,
`ravand_get_page_ideas`, `ravand_get_api`, `ravand_scaffold`, `ravand_check`).

- Read-only, every tool annotated `readOnlyHint`; server `instructions` tell the agent when to call
  what (evals show agents ignore servers without them).
- stdio (`bonyad-ui-mcp`, `bonyad-ravand-mcp`) and stateless Streamable HTTP (`…-http`).
- `ui_find_component` normalizes Persian (ي/ك, ZWNJ) and uses per-component synonyms in English and
  Persian (`tooling/knowledge/ui.mjs`). Add a synonym when an eval shows a miss, with a test in
  `packages/ui-mcp/src/search.test.ts`.
- A need with no component (gantt, kanban, QR code) is answered as such, with its nearest building
  blocks. They are listed in `packages/ui-mcp/src/concepts.ts`; when a component is added, remove its
  entry there.
- `ravand_get_page_ideas` serves `docs/page-ideas.md` one `##` section at a time (the first section is
  the starting point). Keep it ideas with reasons: no code, no fixed templates, or every panel ends up
  looking the same. A new section needs aliases in `packages/ravand-mcp/src/search.ts`.
- `ravand_scaffold` and `ravand_check` are the same code as the `ravand` CLI
  (`packages/ravand-mcp/src/core`). `in-panel.ts` recognises the files the starter panel writes and edits
  them; when a template of `auth.ts` or `router.ts` changes, `pnpm test:scaffold` says whether it still does.

This repo's `.mcp.json` runs both servers from their `dist/` (after `pnpm build`).

## The `ravand` check

The rules of `ravand-guidelines.md` as code; the demo must pass with 0 problems. A deliberate
exception is `// ravand-escape: <reason>` on the line above, and the count is reported. Rules and
their tests: `packages/ravand-mcp/src/core/check.ts`.

## Evals

`tooling/evals`: twelve frozen tasks on a copy of the demo, graded by `tsc`, `ravand check`,
`ui_doctor` and per-task assertions. CI checks the tasks themselves (starting workspaces fail,
reference solutions pass). Model runs are recorded in `tooling/evals/README.md`. Run them before a
release that changes the AI layer, and add a task when an agent keeps making a new mistake.

## Changing something

| Change                       | Also do                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| new ui component or addition | TSDoc + `@example` + a story; a synonym line in `tooling/knowledge/ui.mjs` if needed |
| new Ravand export            | TSDoc + `@example` in its file; list it in the module's `index.ts`                   |
| new or changed recipe        | edit `apps/demo/recipes.json` (files are read from the demo)                         |
| new app-structure rule       | `ravand-guidelines.md` + a rule in `check.ts` with a test; the demo must still pass  |
| new page idea                | edit `docs/page-ideas.md`                                                            |
| new scaffold kind            | `scaffold.ts` + `scripts/scaffold-typecheck.mjs` covers it                           |
