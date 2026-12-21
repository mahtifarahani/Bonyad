# @bonyad/evals

How well do coding agents build with `@bonyad/ui` and `@bonyad/ravand`? Twelve frozen tasks, one
grader.

## Tasks (`tasks.json`)

Each task starts from a copy of `apps/demo` (the reference panel). Most remove a piece of it and
ask for it back; four ask for something new.

| Id                           | Package | What the agent builds                                            |
| ---------------------------- | ------- | ---------------------------------------------------------------- |
| `orders-offset-list`         | ravand  | the orders list: filters, sort, paging, row and bulk actions     |
| `logs-cursor-list`           | ravand  | a cursor-paged list                                              |
| `order-create-page`          | ravand  | a create page around an existing form                            |
| `order-quick-dialog`         | ravand  | a form dialog opened with `showModal`                            |
| `order-tabs`                 | ravand  | a detail page with tab routes and a summary card                 |
| `row-and-bulk-delete`        | ravand  | confirmed row delete and bulk delete                             |
| `order-form-dependent-field` | ravand  | a form with a dependent field, an array, money and a Jalali date |
| `panel-setup`                | ravand  | router, root route, guarded layout                               |
| `customers-feature`          | ravand  | a new module: list, create form, detail tabs, permissions        |
| `logs-jalali-filter`         | ravand  | a Jalali date-range filter wired to the API                      |
| `reports-stat-cards`         | ui      | a screen from `@bonyad/ui` with Persian formatting               |
| `rebrand-theme`              | ui      | an app-level re-brand through the theme variables                |

Tasks are frozen: once a baseline is recorded, a change means a new id.

## Grading (`eval.mjs`)

A run passes only if **all** of these pass in its workspace:

1. **tsc**: the route tree is regenerated, then `tsc --noEmit` against the real packages.
2. **`ravand check`**: 0 problems (escapes are counted, not failed).
3. **`ui_doctor`**: 0 errors (warnings are reported only).
4. **Assertions**: the task's required files, APIs and forbidden patterns.

Two guards keep the grader honest:

- `pnpm sanity`: the untouched starting workspaces must **fail** every task.
- `pnpm baseline`: the reference solutions (the demo's own files, plus `reference/<id>/` for the
  four new tasks) must **pass** every task.

## Running models

```bash
pnpm build                                  # the MCP servers and the packages' llms.txt/docs
cd tooling/evals
node run.mjs --label haiku-none \
  --agent 'claude -p "$EVAL_PROMPT" --model claude-haiku-5-5 --dangerously-skip-permissions'
node run.mjs --label haiku-mcp --mcp --repeat 3 \
  --agent 'claude -p "$EVAL_PROMPT" --model claude-haiku-5-5 --dangerously-skip-permissions'
```

- The agent runs in the workspace (`cwd`) with the prompt in `$EVAL_PROMPT` and `PROMPT.md`.
- `node_modules` is linked in, so the packages' `AGENTS.md`, `skills/`, `dist/llms.txt` and
  `dist/docs` are there to find. `--mcp` adds a `.mcp.json` for both Bonyad servers.
- Conditions: `none` (types only), `docs`, `mcp`, `both`. Run each model the
  team uses, a strong one and a cheap one, with `--repeat 3`.
- Each run writes `results/<date>-<label>.json`.

## Record

| Date       | Condition | Model | Passed | Notes                                                 |
| ---------- | --------- | ----- | ------ | ----------------------------------------------------- |
| 2026-12-02 | start     | —     | 0/12   | sanity: no task is solved by the starting workspace   |
| 2026-12-02 | reference | —     | 12/12  | baseline: the demo (and `reference/`) pass the grader |

Model runs are not recorded yet: they cost real usage (large multi-condition eval suites can run
into hundreds of dollars). Run them before the first release that changes the AI layer, and add a
row per condition.
