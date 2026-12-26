# Architecture

Bonyad is one pnpm + Turborepo workspace. Everything in `packages/` is published publicly to npm
under the `@bonyad` scope with one shared version. Everything in `apps/` is private.

```
packages/
  ui/          @bonyad/ui         shadcn/ui on UI SDK (generated), Bonyad additions, theme, fonts
  ravand/      @bonyad/ravand     TanStack Router / Query / Table / Form for panels, on @bonyad/ui
  agent/       @bonyad/agent      lets an app's AI assistant show @bonyad/ui in its chat (private for now)
  ui-mcp/      @bonyad/ui-mcp     MCP server: find/look up ui components, check an app's setup
  ravand-mcp/  @bonyad/ravand-mcp MCP server + `ravand` CLI: recipes, API, scaffold, structure check
apps/
  frontend-hub/                 this documentation site (English, LTR)
  storybook/                    every ui component, with a11y, keyboard and visual tests
  demo/                         a full Ravand panel on an MSW mock API; recipes + end-to-end tests
  sketch/                       chat-driven prototyping: an agent writes Ravand demos, a live preview
tooling/
  knowledge/                    builds knowledge.json, llms.txt and docs/*.md from the packages' source
  evals/                        frozen agent tasks and their grader
  smoke/                        installs the packed packages in empty Vite and Next.js apps
docs/                           guidelines (this folder), specs/, research/
```

## Dependency direction

- `ravand → ui`. ui never imports Ravand, TanStack or app code.
- `agent → ui`. It knows no router, no data library and no model.
- `apps/* → ravand, ui, agent`.
- `ui-mcp`, `ravand-mcp` import nothing from the packages at runtime: they serve a JSON snapshot
  built from the packages' source.
- Inside Ravand: `form → dialog → app`, `layouts → router → app`, `table → app`. A module imports
  another only through its `index.ts`. The one exception is `app/RavandProvider`, which mounts
  the modal provider from the leaf file `dialog/modal/modal.ts`.

## Source vs build

Each package exports two targets per subpath:

- a source condition: `bonyad-source` for ui, `ravand-source` for Ravand, `agent-source` for agent;
- the built files in `dist/`.

| Who                                  | Reads                                         | Why                              |
| ------------------------------------ | --------------------------------------------- | -------------------------------- |
| Apps outside the repo                | `dist/` (default conditions)                  | the published package            |
| Storybook, demo, hub (dev and build) | source, through the conditions in Vite config | edits show up without rebuilding |
| Ravand's tests and type-check        | ui source                                     | no dependency on ui's build      |
| `turbo build`                        | builds ui, then Ravand, then the apps         | `dist/` + `.d.ts` for publishing |

There are no watch builds. `pnpm dev` only runs the apps, and the apps read the sources.

Inside ui's source, `@/` is shadcn's alias for `packages/ui/src`. Apps that also use `@/` for
themselves (the demo) resolve it by importer; see `apps/demo/vite.config.ts`. Stylesheets
(`@bonyad/ui/styles.css`, `@bonyad/ravand/styles.css`) are aliased to source in the apps, because CSS
`@import` ignores export conditions.

## Builds

- **ui:** `vite build` (one entry per file, preserveModules, not minified), `tsc` declarations,
  `fix-dts-aliases.mjs` (`@/` → relative in `.d.ts`), styles and fonts copied, then
  `check-exports.mjs` (every export has its files, no name is shipped twice).
- **Ravand:** `vite build` (one entry per module) + `tsc` declarations + `styles.css`.
- **agent:** the same, + `styles.css`: only the rules a view needs, each under `.bonyad-view`
  (`scripts/build-css.mjs`).
- **ui and Ravand** then run `tooling/knowledge` into `dist/` (`knowledge.json`, `llms.txt`, `llms-full.txt`,
  `docs/`). The MCP packages run the same builder into `data/knowledge.json`. See
  [AI layer](ai-guidelines.md).

## Releases

Conventional Commits drive semantic-release. Pushes to `development` release `x.y.z-alpha.n`; pushes
to `main` release `x.y.z`. The release job bumps every package in `packages/*` that isn't private,
publishes them all to npm and creates the GitHub release. It starts only after the checks, the
browser tests and the fresh-install tests pass. See `release.config.shared.cjs` and
`.github/workflows/release.yml`; what counts as a breaking change is in `versioning.md`.

The first release: semantic-release starts at `1.0.0` when the history has no tag, so tag the first
commit `0.0.0`. The first `feat:` on `main` then releases `0.1.0` of `@bonyad/ui`,
`@bonyad/ravand`, `@bonyad/ui-mcp` and `@bonyad/ravand-mcp`.
