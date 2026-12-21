# @bonyad/ravand-mcp

[Website](https://bonyad-landing.vercel.app) · [GitHub](https://github.com/mahtifarahani/Bonyad)

A read-only [MCP](https://modelcontextprotocol.io) server and the `ravand` CLI for `@bonyad/ravand`.
The recipes are real files from `apps/demo`, and the API comes from the package's TSDoc, so they
can't drift from the code.

| Tool                  | Returns                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`         | Ranked recipes, exports, fields and route metadata for an English or Persian query, with suggested follow-up calls. |
| `ravand_list_recipes` | Recipe summaries and file counts. Pass `includeRules: true` to get the structure rules too.                         |
| `ravand_get_recipe`   | Demo files and notes for a recipe. Pass `files: ["schemas.ts", "api.ts"]` to select paths by substring.             |
| `ravand_get_api`      | Export signatures and examples, a compact module index, form field bindings, or route `staticData`.                 |
| `ravand_scaffold`     | Files and integration steps for a feature module with `list`, `form`, `dialog` and/or `tabs`.                       |
| `ravand_check`        | Structure check results for an app or selected paths under its `src/`.                                              |

Start with `ravand_find` (for example, `{ "query": "دسترسی", "limit": 5 }`), then fetch a recipe or API
from its results. Search defaults to eight matches. `ravand_find`, `ravand_list_recipes` and
`ravand_check` return both readable text and structured output (`matches`, `recipes` with optional
`rules`, and `root`, `files`, `problems`, `escapes`, respectively).

Pass `name` or batch up to ten lookups with `names`, for example
`{ "names": ["useTableSearch", "field.Input", "staticData"] }`. A module name such as `table` returns
a compact runtime export index. Set `includeTypes: true` for that module's full API, or query
individual exports for signatures and examples. `fields` lists form bindings and `staticData`
describes route metadata.

`ravand_scaffold` accepts `layout` (default `(app)`), `client` (default `@/modules/API/client`),
`locale` (`fa` by default, or `en` for English labels and messages), and `routing` (`file` by default,
or `code`). Code routing generates `modules/<Feature>/routes.snippet.tsx` instead of file routes.
Point its `panelRoute` import to the protected layout and add the exported subtree to that layout's
children or to Sketch's demo route array. Set `layout` to the parent route ID when it differs from
`(app)`. When registering a typed code router with tabs, set `trailingSlash: 'preserve'` in
`createRouter` so Ravand's index-tab links type-check.

## The CLI

```bash
pnpm add -D @bonyad/ravand-mcp

pnpm ravand add list form tabs Customers --title «مشتری‌ها» --item-title «مشتری»
pnpm ravand add list Customers --locale en --routing code --dry-run
pnpm ravand check            # exit 1 on problems
pnpm ravand check --json
```

`ravand add` writes into `src/` (`--dir` to change), refuses to overwrite (`--force`), and prints
what is left: register the new permissions, replace the placeholder types, adapt `api.ts` to the
app's HTTP client (it assumes `@/modules/API/client` exports `request` and `toSearchParams`, as in the
demo; `--client` to change). `--layout`, `--locale`, and `--routing` mirror the MCP options.
`--dry-run` prints the files.

### `ravand check` rules

| Rule              | Checks                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `package-subpath` | `@bonyad/ravand/<app\|router\|table\|form\|layouts\|dialog>` and `@bonyad/ui/<name>` only               |
| `module-import`   | `@/modules/…` across modules, relative paths inside one; routes import modules with `@/`                |
| `route-file`      | route files export only `Route`: no hooks, components or functions                                      |
| `page-name`       | `modules/<Feature>/<Role>Page.tsx` exports `<Feature><Role>Page` (or the singular feature name)         |
| `component-file`  | `modules/<Feature>/components/<Name>/<Name>.tsx`                                                        |
| `http-client`     | only `modules/<Feature>/api.ts` (and `modules/API/`) call the client or `fetch`; error classes are free |
| `icons`           | no `lucide-react`                                                                                       |
| `class-utils`     | no cva / clsx / tailwind-merge / `@/lib/utils` outside copied `components/ui`                           |
| `escape-reason`   | `// ravand-escape: <reason>` (it silences its own and the next line, and is counted)                    |

`mocks/`, `test/`, tests, stories and `*.gen.ts` are skipped.

## MCP config

```json
{
  "mcpServers": {
    "bonyad-ravand": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ravand-mcp"]
    }
  }
}
```

`pnpm dlx @bonyad/ravand-mcp` runs the server (`bonyad-ravand-mcp`); `bonyad-ravand-mcp-http` serves
stateless Streamable HTTP on `PORT` (default 3940) at `/mcp`, with `GET /health`. POST bodies are limited to 1 MiB. Oversized bodies return 413 and invalid JSON returns 400.

## Tests

- `pnpm test`: the rules (the demo must pass with 0 problems), the scaffold, and the server through an
  in-memory MCP client.
- `pnpm test:scaffold` (after `pnpm build`): copies the demo to a temp folder, scaffolds five features covering every
  combination of kinds, regenerates the route tree, then runs `tsc` and `ravand check` on it.
