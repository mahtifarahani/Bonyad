# @bonyad/ravand-mcp

A read-only [MCP](https://modelcontextprotocol.io) server and the `ravand` CLI for `@bonyad/ravand`.
The recipes are real files from `apps/demo`, and the API comes from the package's TSDoc, so they
can't drift from the code.

| Tool                  | Returns                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `ravand_list_recipes` | the recipes (setup, offset list, cursor list, row and bulk actions, form, tabs, access denied) and the rules        |
| `ravand_get_recipe`   | every file of a recipe, with what to notice                                                                         |
| `ravand_get_api`      | signature, TSDoc and example of an export (`useTableSearch`), every export matching a word, or a whole module       |
| `ravand_scaffold`     | the files for `list`, `form`, `dialog` and/or `tabs` of a feature, for the agent to write, plus the follow-up steps |
| `ravand_check`        | the structure rules on an app (below)                                                                               |

## The CLI

```bash
pnpm add -D @bonyad/ravand-mcp

pnpm ravand add list form tabs Customers --title «مشتری‌ها» --item-title «مشتری»
pnpm ravand check            # exit 1 on problems
pnpm ravand check --json
```

`ravand add` writes into `src/` (`--dir` to change), refuses to overwrite (`--force`), and prints
what is left: register the new permissions, replace the placeholder types, adapt `api.ts` to the
app's HTTP client (it assumes `@/modules/API/client` exports `request` and `toSearchParams`, as in the
demo; `--client` to change). `--dry-run` prints the files.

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
stateless Streamable HTTP on `PORT` (default 3940) at `/mcp`, with `GET /health`.

## Tests

- `pnpm test`: the rules (the demo must pass with 0 problems), the scaffold, and the server through an
  in-memory MCP client.
- `pnpm test:scaffold` (after `pnpm build`): copies the demo to a temp folder, scaffolds five features covering every
  combination of kinds, regenerates the route tree, then runs `tsc` and `ravand check` on it.
