# A panel an agent can use: `@bonyad/agent`

- **Date:** 2026-12-27, fifth draft
- **Status:** the move to UI SDK is done on `feat/ui-sdk`. Showing UI (§4) came first and is built, in
  `packages/agent`. §3, an agent that works the page, is built in
  `@bonyad/ravand/agent`; a model hasn't been measured on it yet (§6, phase 1).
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

| Part                                | Who does it                                                         |
| ----------------------------------- | ------------------------------------------------------------------- |
| Reading and changing controls       | UI SDK's bridge (`snapshot`, `query`, `act`)                        |
| Undo of what the agent did          | Ours: UI SDK's history can't put back a private value               |
| Asking before a consequential press | UI SDK's `data-agent-confirm`, set by Ravand's own buttons          |
| Private values                      | UI SDK's `data-agent-secret`, set by Ravand's fields                |
| Places, table data, "is it loaded"  | Ravand: router, table and query state, which no component holds     |
| Reports                             | Our own format (§4); json-render only where a model lays out blocks |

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
- The first draft of the schema in §4 passes a strict host validator (bounded, no unions, no `$ref`, three levels).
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

## 3. The page (built)

One call where the panel starts, in `@bonyad/ravand`'s terms:

```ts
const agent = createPanelAgent({ router })
```

The query client and the rights come from the router's context. There is no `confirm` to answer: what needs
a person is refused, and the person presses it on the page.

It wraps UI SDK's bridge and gives an assistant five flat tools. UI SDK's own `act` is nested too deep
for strict hosts, and it lets a model name any action.

| Tool         | What it does                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `read_page`  | The page's title, its controls (without `offPage` ones), its tables: columns, rows, totals, loading |
| `find`       | A long list's choices, or a control `read_page` left out                                            |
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
- **No mutation from an agent.** Whatever an app forgot to mark, a mutation that starts from the agent's
  press or change is refused. One that starts after a wait of its own, or a plain `fetch`, needs the mark.
- **Undo.** The person sees which fields the agent changed and can take them back; what the person changed
  after it stays.
- **Nothing outlives its page.** `offPage` entries are dropped from everything a tool returns. The bridge
  can't be destroyed, so signing out or switching tenant reloads the document.
- **The assistant's own window** is not modal, and marked `data-agent-hidden`. On a phone it closes
  before the agent acts.

What the demo showed, in a browser:

- UI SDK lists 100 components and stops. Three buttons in each row of a table are more, so a form dialog
  over a list lost its last fields. While a page is that long, only what is in reach is read.
- In a browser with popovers a dialog stays in the table row it was opened from. jsdom has none and
  moves it to the end of the page, so only the end-to-end tests see this.
- Tabs that are routes aren't searched: looking would navigate.

**WebMCP** stays off unless an app turns it on: it would hand the page to an agent the app didn't choose.

## 4. Showing UI (built)

One tool, `createUiTool`, and one component, `<UiView>`. The guide is `packages/agent/README.md`, and the
demo's Assistant page is a whole example. What was decided, and why:

- **The model names sources, the app loads them.** The model never writes a figure from the panel, so it
  can't show a wrong one. A source is a `metric` (stat, chart), a `list` or a `card`, the app's own
  component for one record.
- **Text kinds beside them:** `steps`, `facts`, `table` and `note` hold the model's own words, for answers
  that come from documents. One string with a line per item, because nesting is what strict hosts refuse
  and what small models get wrong.
- **Not json-render.** Its open map of elements is refused by a strict host's schema check, and nothing so
  far needed a layout the fixed one can't give. It stays phase 3.
- **The schema** has one block shape: every string and array is bounded, no unions, no `$ref`, at most
  three levels. A test holds it to that.
- **What the schema can't say** is checked when the tool runs. A problem names the values that would work,
  so the model can correct itself.
- **Rights:** a source with `allowed` is listed only for people who may see it, and shows "no access" where
  the host's tool list is fixed. The API authorizes every request in both cases.
- **What the model gets back:** a line per block, with a figure only from a source marked `tell`.
- **The period** is resolved once per view, in the calendar and time zone of the app, and shown with its
  dates when something on screen is of it.
- **Any chat:** `pageTool` fits widgets that run tools in the page, and `styles.css` works on a page
  without Tailwind and inside a widget with its own reset.

Measured on 2026-12-27: 12 Persian questions with Claude Haiku 5.5, 10 right, none with broken arguments.
One miss was an unclear question, one an answer it declined to make up. Too few to be a benchmark.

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
_Status:_ built and tested, in the demo too (`apps/demo/tests/panel-agent.spec.ts`), with the calls written
by hand. The 95% needs a model: tasks in `tooling/evals`, once question 2 of §9 is answered.

**Phase 2: showing UI. Built, before phase 1.** What is left is the measure.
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
| Its calendar shows Gregorian months | We keep our own calendar; our date pickers take ISO dates from the agent             |
| json-render is 0.x                  | Behind our own report format, loaded only when it is used                            |
| The evidence is thin                | §2's scripts weren't kept. Phases 1 and 2 rebuild them as `tooling/evals` tasks      |

## 9. Open questions for the owner

1. Is `@bonyad/agent` published, and when? It is `private` until then.
2. Which small model must it work with?
