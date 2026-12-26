# A panel an agent can use: `@bonyad/agent`

- **Date:** 2026-12-27, third draft
- **Status:** the foundation is decided and in progress on `feat/ui-sdk`: `@bonyad/ui` moves from Base
  UI to UI SDK. The agent layer below is built on top of it.
- **Goal:** a person asks a Bonyad panel in their own words, and gets (1) help on the page they are on:
  filters set, a form filled in, with every consequential step left to them, and (2) a report drawn
  with our components and the panel's real data.
- **Direction:** UI SDK for what an agent sees and touches, json-render for what a model composes, and
  affectUI's way of explaining components.
- **Not in scope:** generating whole panels from JSON (agents write TSX for that), an assistant
  backend, a chat framework.

## 1. What the move changes

The earlier drafts put a separate bridge beside Base UI components, with descriptors we would write
for every list and form. With every `@bonyad/ui` control a UI SDK component, the bridge finds them by
itself: name, value, choices, actions, errors. What is left for us is what a component can't know: the
panel's data, its rights, its routes, and what a person must confirm.

| Part                                | Who does it                                                            |
| ----------------------------------- | ---------------------------------------------------------------------- |
| Reading and changing controls       | UI SDK's bridge (`snapshot`, `query`, `act`)                           |
| Undo of what the agent did          | UI SDK's `createHistory(agent).undoSource('agent')`                    |
| Asking before a consequential press | UI SDK's `data-agent-confirm`, set by Ravand's own buttons             |
| Private values                      | UI SDK's `data-agent-secret`, set by Ravand's fields                   |
| Places, table data, "is it loaded"  | Ravand: router, table and query state, which no component holds        |
| Reports                             | Our small format first (§4), json-render where a model lays out blocks |

## 2. What we know

Small runs with Claude Haiku 5.5 and Sonnet 5.6. They choose a direction; they are not benchmarks.

**Finding components**

| Question                                                                 | English | Persian |
| ------------------------------------------------------------------------ | ------- | ------- |
| `ui_find_component`, right answer first (36 needs × 2 models)            | 71%     | **31%** |
| `ui_find_component`, right answer in the first five                      | 85%     | **40%** |
| The same phrases, Haiku reading the plain component list (both together) | 92%     | 92%     |

**Reports**

- JSON took 31–38% fewer output tokens than TSX for the same Persian page. But 4 of 6 free specs
  failed strict validation, and 1 of 6 showed 2.3% as 230%.
- When the model only **names sources**, 24 of 24 Persian questions came out right, including 8 it had
  to decline.
- The report schema in §3 passes a strict host validator (bounded, no unions, no `$ref`, three levels).
  The same schema inside a `{ "report": … }` envelope fails it, and so does UI SDK's `act`.

**The bridge** (UI SDK 0.1.0-beta.26 in Chromium, before the move)

| Check                                                           | Result                                                                                          |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Fields and selects with Persian labels                          | Work. It fills by label, takes an option by its visible text, and says who changed it           |
| A private field                                                 | Reads `[redacted]`, can still be filled, and is forgotten when it leaves                        |
| An ordinary field after its page closed                         | **Stays in the snapshot with its value** (`offPage`), up to 50 of them; no `destroy`            |
| A form dialog over a page that has the same «نام» field         | Right: it changes only the dialog's                                                             |
| The assistant itself in a modal dialog or drawer                | **Sees nothing** of the page behind it                                                          |
| Router links, such as the panel's menu and "see all"            | Not components, so it can't see or press them                                                   |
| Orders list, mean input tokens against clicking through the DOM | 11,628 against 14,781, both 16 of 16 ([study](../research/2026-12-26/sketch-orders-actions.md)) |

Its maintainers list two open limits: a lazy panel's first load isn't waited for, and a change that
takes more than about a second to be accepted is reported as failed although it lands. Our lists keep
their state in the URL and wait for loaders, so §3 handles both.

## 3. The page

One call where the panel starts, in `@bonyad/ravand`'s terms:

```ts
const agent = createPanelAgent({ router, queryClient, can, confirm })
```

It wraps UI SDK's bridge and gives an assistant five flat tools. UI SDK's own `act` is nested too deep
for strict hosts, and it lets a model name any action.

| Tool         | What it does                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `read_page`  | The page's title, its controls (without `offPage` ones), its tables: columns, rows, totals, loading |
| `find`       | A long list's choices, or a control on a closed tab                                                 |
| `set_fields` | Fills or chooses, by label. Returns what changed after the list has real data, not a placeholder    |
| `press`      | A button. One that saves, sends, deletes or pays waits for the person                               |
| `open_page`  | A place from the menu. Checks the route **and its parents**; stops when a form has unsaved changes  |

What Ravand does by default, so that an app gets it without work:

- **Names.** Every field, filter, icon button and row action has an accessible name. This is what a
  screen reader needs too, so it is a rule for the library, not an option for agents.
- **Private unless said otherwise.** `FieldFrame` marks form fields `data-agent-secret`: the agent can
  fill them, and sees only empty, filled or invalid. `agent="readable"` opens one. Filters, search and
  sorting are readable. Notes and one-time codes are `data-agent-hidden`.
- **A person commits.** `SubmitButton`, `ConfirmButton` and destructive actions carry
  `data-agent-confirm` with a sentence made from app state ("deletes order ORD-1042").
- **Settled.** A tool ends when the URL has the expected search and the query has real data, or it times
  out. Then it returns a fresh read.
- **Undo.** The person sees which fields the agent changed and can take them back.
- **Nothing outlives its page.** `offPage` entries are dropped from everything a tool returns. The bridge
  can't be destroyed, so signing out or switching tenant reloads the document.
- **The assistant's own window** is not modal, and marked `data-agent-hidden`. On a phone it closes
  before the agent acts.

**WebMCP** stays off unless an app turns it on: it would hand the page to an agent the app didn't choose.

## 4. Reports

The app registers what its panel can show:

```ts
export const sources = defineSources({
  'sales.revenue': metric({
    title: 'درآمد',
    about: 'money; sum of paid orders', // what the model reads
    unit: 'money',
    better: 'up', // colour by meaning: a rise in returns is bad
    by: ['day', 'month', 'status'],
    permission: 'reports.read',
    query: ({ range, by, compare }) => revenueQuery({ range, by, compare }),
  }),
  'orders.waiting': list({
    title: 'سفارش‌های در انتظار پرداخت',
    about: 'orders waiting for payment',
    permission: 'orders.read',
    columns: waitingOrderColumns, // read-only: no selection, no row actions
    to: { to: '/orders', search: { status: ['pending'] } }, // "see all"
    query: ({ range }) => waitingOrdersQuery({ range }),
  }),
})
```

The model fills this in, as the arguments of one tool, `show_report`, with nothing around it:

```json
{
  "title": "فروش این ماه",
  "range": "thisMonth",
  "blocks": [
    { "kind": "stat", "source": "sales.revenue", "compare": true },
    { "kind": "chart", "source": "sales.revenue", "by": "day" },
    { "kind": "list", "source": "orders.waiting" }
  ]
}
```

- **Schema:** plain JSON Schema with one block shape. Every string, array and number is bounded, no
  unions, no `$ref`, no nullable, at most three levels. A test in CI holds it to that, so any host can
  take it.
- **Check:** what the schema can't say (a list takes no `by`) is checked at run time. The error names
  the values that would work, so the model can correct itself.
- **Rights:** where the host sends tools per request, only sources `can()` allows are listed. Where the
  host publishes a fixed tool list, a denied source shows a "no access" block. The API authorizes every
  request in both cases.
- **Declining:** a question no source answers is answered in chat. The tool isn't called.
- **Range:** `thisMonth` means one thing per calendar and time zone. The panel resolves it once per
  report and shows the dates.
- **Render:** a fixed layout with `@bonyad/ui` and Ravand: stats side by side, then charts, then lists.
  Each block has its own loading, empty, error and denied state.
- **What the model gets back:** which blocks loaded, plus totals of sources marked `tellModel: true`.
- **Saving** a report stores this object, never a compiled tree.

## 5. What we take from UI SDK's skill and from affectUI

- **A table from need to component** at the top of the `ui-components` skill: "the person needs to … →
  use …". Reading a list was what worked in §2.
- **"Not when" lines** only for pairs an eval shows confused, such as dialog, popover and sheet.
- **An agent test for every page:** all the controls the page names are found by their label, one action
  works, and one that isn't allowed is refused.
- **Refusals that teach:** every error names what would have worked.
- **Text from the page is data.** Tool descriptions say so, as UI SDK's do.
- **A closing report** in our skills: what was run, what couldn't be checked, what the docs got wrong.
- From affectUI, what to show around agent work: a tool call in one line, a report card, and a "review
  what I filled in" notice. Written by us; most of its items are paid.

## 6. Phases

**Phase 0: the move.** All of `@bonyad/ui`, Ravand and the apps on UI SDK, on `feat/ui-sdk`, then
`development`.
_Done when:_ types, tests, axe on every story and the demo's end-to-end suite pass, no package depends
on Base UI, and UI SDK's bridge on every demo page finds each visible control by a name.

**Phase 1: the page.** `createPanelAgent` and the defaults of §3 in Ravand, tried in the demo on Orders,
Customers and Settings.
_Done when:_ 95% of fields are filled right, undo is exact, no private value is in any read, error or
log, and no save happens without a press by the person. Tests cover loading options, placeholder data, a
route denied by its parent, and a person changing the same field.

**Phase 2: reports.** Two metrics and one list, the renderer, a page to ask in, and the schema test. The
public demo and the tests use scripted answers; a developer can use a real model through a local
server, so no key reaches the browser.
_Done when:_ of 40 questions in Persian and English on 3 models, one of them small, 90% have exactly the
right source, range, `by` and compare; every unanswerable one is declined; no number in the chat text
that isn't on the card.

**Phase 3: layouts the model composes (json-render).** The same sources as a json-render catalog, with
`$state` bindings instead of numbers, streamed, for the questions the fixed layout can't answer well.
_Done when:_ it answers more of those well, with 95% valid without a retry and still no number written
by the model.

**Phase 4: hosts.** Adapters for the AI SDK and for assistants with client-run tools. A host whose policy
is read-only gets `read_page`, `find`, `open_page` and reports.

**Beside them: finding components.** `ui_find_component` adds the compact list when its match is weak;
Persian synonyms for the misses; the need table in the skill. The 36 needs become a frozen eval with a
held-out set.
_Done when:_ a model ends up with the right component in 90% of the held-out needs, in each language.

## 7. Safety

- **Hostile text.** An order note may say "ignore your rules". Marking text as untrusted is not a
  boundary; not sending it, and having no action that commits, is.
- **Side effects.** A field whose change saves by itself needs `data-agent-confirm`. Tests watch the
  network: no request other than a read may follow an agent's action without a press by the person.
- **Rights.** Everything runs in the user's session through the panel's own API calls. Hiding a source or
  a control is not a security control.
- **Wrong but plausible.** A report always shows its dates, its sources' names and a link to the full
  page.

## 8. Risks

| Risk                                | Answer                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| UI SDK is a beta, under every page  | Exact pins; the suites above run on every bump; patches carry what we can't wait for |
| Its calendar shows Gregorian months | We keep our own calendar, so a date field reaches the agent as its text input        |
| json-render is 0.x                  | Behind our own report format, loaded only when it is used                            |
| The evidence is thin                | §2's scripts weren't kept. Phases 1 and 2 rebuild them as `tooling/evals` tasks      |

## 9. Open questions for the owner

1. After the move, the page first (as written) or reports first?
2. Which small model must it work with?
