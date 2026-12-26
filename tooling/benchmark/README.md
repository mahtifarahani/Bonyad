# @bonyad/benchmark

The same short prompt, given to the same model, on Bonyad and on three other ways to build a React
panel. A real browser then uses the finished panel, and that alone decides the
score. The landing
page's `/benchmark` shows the results.

`tooling/evals` asks a different question (does an agent follow Bonyad's own structure?) and can't
compare stacks: its grader looks for Bonyad's APIs.

## What is compared

| Stack                | Starts from                                                | Help for the agent, as its own docs recommend |
| -------------------- | ---------------------------------------------------------- | --------------------------------------------- |
| Bonyad               | `ravand add panel`, packages from npm                      | both `AGENTS.md`, skills, both MCP servers    |
| react-admin          | `create-react-admin`                                       | its skills, Context7                          |
| Refine + Ant Design  | `create-refine-app --preset refine-antd`, with its samples | Context7 (Refine publishes no skill)          |
| shadcn/ui + TanStack | `shadcn init` with every component and TanStack added      | its skill and MCP server                      |

Models: Muse Ember 1.1 (Command Code), Claude Haiku 5.5 and Claude Sonnet 5.6 (Claude Code).
In the published run, the last follow-ups to Muse Ember went through Token Harbor instead of Meta's own
provider, whose quota was used up; the model and the price counted are the same. One of Refine's
Persian runs is left out: its follow-up hung for 15 minutes twice.

## Keeping it fair

- **One prompt for all.** It names no library, component or file. The API is described in `API.md`.
- **Nobody's home API.** Its parameters and response shape are no stack's default, Bonyad's
  included, so every stack has to adapt.
- **Graded by use, not by code.** Checks find things by role, label and text, and read what reached
  the server. They must accept any reasonable interface: a page or a dialog, a menu or a tab, an
  icon or a word. A check that fails a panel a person would accept is a bug in the check.
- **Bonyad comes from npm**, and the agent can't read this repository.
- **Agents check their work by building and type-checking only.** Every starter's `AGENTS.md` says so:
  parallel runs would meet on the same ports, and using the panel is the grader's job.
- **Every run counts.** Failed and slow ones stay in the results. The only runs left out are those
  the provider or the agent's own program cut off (rate limit, outage, a hang without an answer), and one batch, for all four stacks alike, that other work
  on the same computer had slowed down. They were left out before anything was graded, so the published
  numbers have two runs of each stack, task and model, except for that one of Refine's.
- **The Persian task is Bonyad's home ground**, so the page reports it apart from the others.

## A run

1. Copy the stack's starter, add `API.md`, and give the agent the task's prompt.
2. Build the app, serve it with the mock API (`server.mjs`) and run the task's checks.
3. If something fails, send one follow-up that lists the failed checks in plain words. At most two
   prompts in all.

Between 2 and 3, look at the screenshot of every failure. When a person would have managed, the check
is fixed and everything is graded again (`--again`) before any follow-up is sent.

`prompts` is how many were needed, `seconds` counts only the agent's work, `costUsd` is the list price
of the tokens used (Claude Code reports it; for Muse Ember it is worked out in `agents.mjs`) and
`lines` is what `git diff` adds, without lock files and generated files. `results.json` has every run
behind the numbers.

## The look

Whether a panel works says nothing about how it looks, so that is measured apart, on the panel as its
last prompt left it:

- `look.mjs` photographs the list, the form (or the order's page) and the list on a phone. It counts
  the elements that fail WCAG A and AA (axe), and how far the list must be pushed sideways on a phone.
- `jury.mjs` shows the four panels of the same model and task to two models of two companies, with the
  names blanked and the letters shuffled for every vote, and asks for a ranking.
- The page's pictures are the cheapest model's first run in which all four panels opened, whatever they
  look like. The first Orders run is skipped: Refine's panel showed no data there. It still counts as
  failed, but has no axe or phone measure.

Refine's starter has a banner that asks for a GitHub star; nobody ships it, so it is hidden.

## Commands

From `tooling/benchmark`:

```bash
node starters.mjs                 # make the four starters (once)
node run.mjs ask --repeat 2       # the first prompt of every run; skips the ones already sent
node run.mjs grade                # grade what is new
node run.mjs failures             # what failed, with screenshots
node run.mjs ask --follow-up      # one more prompt for the runs with failures, then grade again
node look.mjs                     # pictures and measures of every finished panel
node jury.mjs                     # the blind votes
node report.mjs                   # results.json and the landing page's benchmark.json
```

To measure Bonyad's next version before its release, pack the four packages and use another folder, so
the published runs stay as they are:

```bash
for p in ui ravand ui-mcp ravand-mcp; do pnpm --filter @bonyad/$p pack --pack-destination /tmp/next; done
export BENCH_DIR=/tmp/panel-bench-next BONYAD_PACKAGES=/tmp/next
node starters.mjs bonyad && node run.mjs ask --stacks bonyad --repeat 2
```

`--stacks`, `--tasks` and `--models` choose a part. It runs on macOS, with `claude` and `command-code`
installed and signed in.

The agents run with full permissions inside a macOS sandbox that lets them write only to their
workspace and their own caches.

## A task (`tasks/<id>.mjs`)

```js
export default {
  id: 'customers',
  title: 'Customers',
  prompt: 'Add a Customers section…', // what a person would type, and no more
  api: '# API\n…', // written to API.md
  checks: [
    {
      id: 'search',
      label: 'Searching the list by name shows only the matches',
      // Throws when it does not work. Each check gets its own server, data and browser context.
      async run({ page, api, open, visitor }) {},
    },
  ],
}
```

`label` is both what the page shows and what the follow-up prompt says, so it describes what a person
sees, without a hint about the code.

- `page`: a Playwright page (1280×900, 6 s default timeout). `open()` loads the panel's start page.
- `visitor(url)`: a page in a new context, as if the link was sent to someone.
- `api.log`: every request so far: `{ method, path, query, body, status, response }`, in order.
- `api.db`: the server's data now (`customers`, `orders`).
- `api.waitFor(fn, message, ms = 6000)`: waits until `fn(log)` is truthy and returns it.
