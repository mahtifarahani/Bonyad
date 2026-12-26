# @bonyad/evals

How well do coding agents build with `@bonyad/ui` and `@bonyad/ravand`? The grader reports the 12 frozen recipe-reachable tasks separately from four held-out tasks.

## Tasks (`tasks.json`)

Each task starts from a copy of `app/`, a small panel (orders, logs, an empty reports page) that
doesn't follow `apps/demo`, so the demo can grow without changing a task. Most tasks remove a piece of
it and ask for it back. The held-out tasks have `heldOut: true` and test combinations outside the recipe catalog.

| Id                            | Package | What the agent builds                                                |
| ----------------------------- | ------- | -------------------------------------------------------------------- |
| `orders-offset-list-3`        | ravand  | the orders list: filters, sort, paging, row and bulk actions         |
| `logs-cursor-list-2`          | ravand  | a cursor-paged list                                                  |
| `order-create-page-2`         | ravand  | a create page around an existing form                                |
| `order-quick-dialog-2`        | ravand  | a form dialog opened with `showModal`                                |
| `order-tabs-2`                | ravand  | a detail page with tab routes and a summary card                     |
| `row-and-bulk-delete-2`       | ravand  | confirmed row delete and bulk delete                                 |
| `order-form-dependent-field`  | ravand  | a form with a dependent field, an array, money and a Jalali date     |
| `panel-setup`                 | ravand  | router, root route, guarded layout                                   |
| `customers-feature-2`         | ravand  | a new module: list, create form, detail tabs, permissions            |
| `logs-jalali-filter`          | ravand  | a Jalali date-range filter wired to the API                          |
| `reports-stat-cards`          | ui      | a screen from `@bonyad/ui` with Persian formatting                   |
| `rebrand-theme`               | ui      | an app-level re-brand through the theme variables                    |
| `invoices-list-page`          | ravand  | invoice list with Persian money, status badges and shareable filters |
| `settings-base-ui-triggers-2` | ui      | one button for a tooltip and dialog, plus a notification switch      |
| `customer-account-form`       | ravand  | reusable account form with four controls and a leave guard           |
| `reports-ltr-summary`         | ui      | English report inside a Persian panel with logical spacing           |

Tasks are frozen: once a baseline is recorded, a change means a new id. `orders-offset-list-2` replaces
`orders-offset-list`, which required `DataTableColumnHeader` in the columns: a plain string header now
gets the sort menu by itself. The `-2` ids (and `orders-offset-list-3`) replace tasks that asked for flat
page files (`ListPage.tsx`), which `ravand check` now rejects in favour of `Page.tsx` and
`modules/<Sub>/Page.tsx`.

## Grading (`eval.mjs`)

A run passes only if **all** of these pass in its workspace:

1. **tsc**: the route tree is regenerated, then `tsc --noEmit` against the real packages.
2. **`ravand check`**: 0 problems (escapes are counted, not failed).
3. **`ui_doctor`**: 0 errors (warnings are reported only).
4. **Assertions**: the task's required files, APIs and forbidden patterns.

Two guards keep the grader honest:

- `pnpm sanity`: the untouched starting workspaces must **fail** every task.
- `pnpm baseline`: the reference solutions (the app's own files, plus `reference/<id>/` where present) must **pass** every task.

## Running models

Build the packages and MCP servers with `pnpm build`. Run `pnpm sanity` and `pnpm baseline` from
`tooling/evals` before collecting scores. These quick checks use the demo dependencies directly.
Use `node run.mjs --reference --condition none` to check the published declarations instead.

Each agent starts in a fresh directory with the task in `PROMPT.md` and `$EVAL_PROMPT`.
The harness copies the built Bonyad packages, links third-party dependencies individually and
resolves `@/*` only inside the copied app. Choose one condition with `--condition`.

| Condition              | Package documentation | Both MCP servers in `.mcp.json` |
| ---------------------- | --------------------- | ------------------------------- |
| `none` (agent default) | no                    | no                              |
| `docs`                 | yes                   | no                              |
| `mcp` (also `--mcp`)   | no                    | yes                             |
| `both`                 | yes                   | yes                             |

Documentation includes `dist/docs`, `dist/llms*.txt`, `dist/knowledge.json`, `AGENTS.md` and
`skills/`. All conditions include runtime code and types. The harness controls workspace content.
Third-party links and server paths still point outside the workspace. For strict isolation, restrict
agent filesystem access and disable unrelated global instructions, MCP servers and network search.

### A/B protocol

Pin the commit, agent version, model, tool permissions and budget. Run the same tasks three times
per condition with fresh sessions. Rotate condition order across models. Verify that the client
loads the two configured servers in MCP runs. Use distinct labels because same-day labels overwrite
earlier results. From `tooling/evals`, with `MODEL` set to the chosen model ID, run

```bash
export MODEL
for condition in none docs mcp both; do
  node run.mjs --label "$MODEL-$condition" --condition "$condition" --repeat 3 --stream-json \
    --agent 'claude -p "$EVAL_PROMPT" --model "$MODEL" --verbose --output-format stream-json'
done
```

Use `--tasks id,id` for a pilot and `--keep` to inspect workspaces. Compare MCP against none,
then both against docs. Report held-out performance separately and keep held-out solutions out
of recipes and prompts. Review failed agent exits before interpreting differences.

### Reading results

The console and `results/<date>-<label>.json` summarize overall, recipe-reachable and held-out
passes. Each repetition counts once. The JSON includes pass fractions and per-run findings.
`doctorWarnings`, `asChildCount` and `physicalClassCount` are diagnostics. The counts scan all
`src/**/*.tsx` text, including unchanged code. Only explicit task assertions make these patterns
a failure.

`--stream-json` reads newline-delimited Claude events and echoes tool names. It records
`inputTokens`, `outputTokens`, `cacheReadTokens` and `turns` from the final result, falling back
to distinct assistant messages. `toolCalls` counts calls by name. `wastedCalls` counts failed
tool results and repeated MCP lookups with identical arguments, once per call ID. Averages
cover measured runs for telemetry and all runs for warnings. Without streaming, agent output
passes through and usage metrics are omitted.

## Record

| Date       | Condition | Model | Passed | Notes                                                 |
| ---------- | --------- | ----- | ------ | ----------------------------------------------------- |
| 2026-12-02 | start     | —     | 0/12   | sanity: no task is solved by the starting workspace   |
| 2026-12-02 | reference | —     | 12/12  | baseline: the demo (and `reference/`) pass the grader |

Model runs are not recorded yet: they cost real usage (large multi-condition eval suites can run
into hundreds of dollars). Run them before the first release that changes the AI layer, and add a
row per condition.
