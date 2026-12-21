# @bonyad/ui-mcp

A read-only [MCP](https://modelcontextprotocol.io) server for `@bonyad/ui`. It serves a snapshot of
the package's own knowledge (built from its source, the shadcn examples and the Persian additions'
TSDoc), so it works without the Bonyad repo on disk.

| Tool                 | Returns                                                                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui_list_components` | every component by category: name, raw shadcn or Persian addition, one-line purpose; the helper pages and the rules                                                          |
| `ui_get_component`   | import path, exports, `tv` variants, `data-slot` parts, props (additions), shadcn docs link, Storybook story and an example; also `persian` and `theme`                      |
| `ui_find_component`  | the best components for a need, in English or Persian («مبلغ», «تاریخ تحویل»), with why each matched                                                                         |
| `ui_doctor`          | an app's setup: dependency, the one stylesheet import (and no extra `tailwindcss`), `dir="rtl"` or `dir="ltr"`, matching providers, imports, icons, logical classes, colours |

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
(default `/mcp`), with `GET /health`. It has no auth: put TLS and auth in front of it.

## How the data is made

`pnpm build` runs `tooling/knowledge` (`cli.mjs ui data --json-only`), which reads
`packages/ui/src`, `shadcn.lock.json`, the generated Storybook examples and the additions' TSDoc,
and writes `data/knowledge.json`. The same build writes `@bonyad/ui`'s `dist/llms.txt` and
`dist/docs/*.md`, so the server and the docs always say the same thing.
