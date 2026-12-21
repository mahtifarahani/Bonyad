# @bonyad/ui-mcp

[Website](https://bonyad-landing.vercel.app) · [GitHub](https://github.com/mahtifarahani/Bonyad)

A read-only [MCP](https://modelcontextprotocol.io) server for `@bonyad/ui`. It serves a snapshot of
the package's own knowledge (built from its source, the shadcn examples and the Persian additions'
TSDoc), so it works without the Bonyad repo on disk.

| Tool                 | Returns                                                                                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui_list_components` | components by category (name, raw shadcn or Persian addition, one-line purpose) and helper pages; filterable by `kind` and `category`, with optional `includeRules`                                                                                           |
| `ui_get_component`   | import path, exports, `tv` variants, `data-slot` parts, props (additions), and examples. Supports batching (`names[]`, 1–10), `detail` (`compact` default, `examples`, `full`), `example`, `persian` (including helper names like `formatMoney`), and `theme` |
| `ui_find_component`  | the best components and helpers (`persian`, `theme`) for one or more needs (`need` or batched `needs[]`, 1–10), in English or Persian, with stemming, compound and fuzzy matching, plus structured output                                                     |
| `ui_doctor`          | an app's setup (dependency, stylesheet, `dir="rtl"`/`"ltr"`, providers, imports, icons, logical classes, colours) as formatted text and structured `{ errors, warnings, findings }`                                                                           |

## Use it

```json
// .mcp.json (Claude Code), or your client's MCP config
{
  "mcpServers": {
    "bonyad-ui": { "command": "pnpm", "args": ["dlx", "@bonyad/ui-mcp"] }
  }
}
```

Or install it in the app (`pnpm add -D @bonyad/ui-mcp`) and run `bonyad-ui-mcp`.

Hosted: `bonyad-ui-mcp-http` serves stateless Streamable HTTP on `PORT` (default 3939) at `MCP_PATH`
(default `/mcp`), with `GET /health` and a 1 MB request body limit. It has no auth: put TLS and auth
in front of it.

## How the data is made

`pnpm build` runs `tooling/knowledge` (`cli.mjs ui data --json-only`), which reads
`packages/ui/src`, `shadcn.lock.json`, the generated Storybook examples and the additions' TSDoc,
and writes `data/knowledge.json`. The same build writes `@bonyad/ui`'s `dist/llms.txt` and
`dist/docs/*.md`, so the server and the docs always say the same thing.
