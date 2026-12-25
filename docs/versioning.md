# Versioning

All four packages share one version and follow [semantic versioning](https://semver.org) from `1.0.0`. Keep them on the same version: `@bonyad/ravand` asks for an `@bonyad/ui` of its own major version, at least as new as itself.

## What is public

| Public: a breaking change needs a new major version                                | Not public: may change in any version                                |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Every export of a documented subpath: names, props, types, defaults, value formats | Files reached by a deep path into `dist/`                            |
| The `ravand` and `bonyad-ui` commands: arguments and exit codes                    | The text the commands print, and the code `ravand add` generates     |
| MCP tool names and their inputs                                                    | The text MCP tools return, `knowledge.json`, `llms.txt` and `docs/*` |
| The theme's CSS variables listed in the README, and the `data-slot` names          | Tailwind class names inside a component, spacing, colours, animation |
| `RavandStrings` and `UiStrings` keys that exist                                    | New keys (an app that passes its own texts gets English for them)    |

A few cases that are easy to misjudge:

- **A look can change in a minor version.** The theme gets better over time. If your app has pixel tests, expect to update them.
- **A stricter `ravand check` or `ui_doctor` rule** comes in a minor version, so CI may report something new after one.
- **A bug fix** that makes a component do what its documentation says is a patch, even if an app relied on the bug.
- **Types of TanStack, Base UI and Zod** show through by design. A new major version of one of them is a new major version here.

## What is supported

| Runtime      | Versions                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| React        | `@bonyad/ui`: 19.0 and newer. `@bonyad/ravand`: 19.2 and newer                                          |
| Tailwind CSS | 4.3 and newer                                                                                           |
| Node         | 22 and newer (build tools, the CLI and the MCP servers)                                                 |
| Browsers     | Chrome and Edge 111+, Firefox 128+, Safari 16.4+: the browsers Tailwind CSS 4 supports                  |
| Frameworks   | `@bonyad/ui`: Vite and the Next.js App Router. `@bonyad/ravand`: client-rendered TanStack Router (Vite) |

CI runs the keyboard tests and the whole demo panel in current Chromium, Firefox and WebKit (Safari's engine). The older versions in the table are not tested one by one. It also installs the packed packages in an empty Vite app (on React 19.0), a scaffolded panel and a Next.js app before every release.

Dropping a version from this table is a breaking change.

## Deprecation

A public name is first marked `@deprecated` in a minor version, with its replacement in the message, and removed in the next major version at the earliest.

## Working on a change

- `pnpm api:check` compares the built types with `packages/{ui,ravand}/api.snapshot.txt` and fails when they differ. If the change is meant, run `pnpm api:update` and commit the diff: it is the review of the API change.
- Removing or renaming an export, a prop or a type, narrowing what a prop accepts, or making one required is breaking. Say so with a `BREAKING CHANGE:` footer in the commit, which is what raises the major version.
- An update of a dependency can also change the snapshot, because its types show through. Read that diff the same way.

## Channels

| Branch        | npm tag  | Example         | For                                         |
| ------------- | -------- | --------------- | ------------------------------------------- |
| `main`        | `latest` | `1.2.0`         | everyone                                    |
| `development` | `alpha`  | `1.0.0-alpha.1` | trying the next version: `@bonyad/ui@alpha` |

Merging `development` into `main` releases what the alphas led to. For `1.0.0`, do that only when the alpha has run in a real panel for two weeks with no serious bug and no API change.
