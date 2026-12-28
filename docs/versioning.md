# Versioning

All four packages share one version and follow [semantic versioning](https://semver.org) from `1.0.0`. Keep them on the same version: `@bonyad/ravand` asks for an `@bonyad/ui` of its own major version, at least as new as itself. Coming from version 1: [Moving to version 2](./migrating-to-2.md).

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
- **Types of TanStack, UI SDK and Zod** show through by design. A new major version of one of them is a new major version here.

## UI SDK (beta)

`@bonyad/ui` and `@bonyad/ravand` currently depend on `@ui-sdk/react` in `0.1.0-beta.*`. What that means for apps:

- **Exact pin.** We pin `@ui-sdk/react` to an exact beta version instead of a caret range, so a routine install or lockfile refresh will not pull an untested beta.
- **Breaking changes follow our semver.** When a new UI SDK beta changes an internal detail, we adapt our wrappers in a patch or minor release. If a change alters the public props or types that show through `@bonyad/ui`, we treat it as a breaking change and ship it in a new major version of Bonyad, checked against `api.snapshot.txt`.
- **Stick to documented props.** Apps that use `@bonyad/ui`'s documented props and exports are shielded from most beta churn; apps that reach into undocumented `@ui-sdk/react` props should read the release notes before upgrading.
- **If UI SDK breaks or stops.** `@bonyad/ui` keeps shadcn's component names, props and markup as its public contract. If UI SDK were abandoned or diverged too far, we can replace the primitive layer underneath (such as Base UI or Radix) behind the same `@bonyad/ui/*` exports, and any app can eject a single component at any time.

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

Merging `development` into `main` releases what the alphas led to.
