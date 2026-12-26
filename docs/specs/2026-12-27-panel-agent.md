# A panel an agent can use: `@bonyad/agent`

- **Date:** 2026-12-27, second draft
- **Status:** Waiting for the owner. Two independent reviews of the first draft both said "go with
  changes"; their findings are applied here.
- **Goal:** a person asks a Bonyad panel in their own words, and gets (1) a report drawn with our
  components and the panel's real data, and (2) help on the page they are on: filters set, a form
  filled in, with every consequential step left to them.
- **Direction:** json-render for what a model composes, UI SDK's agent bridge for what it touches, and
  affectUI's way of explaining components. Each library enters at the phase where it does work we
  would otherwise write ourselves, and only if it wins there.
- **Not in scope:** replacing Base UI or shadcn, generating whole panels from JSON (agents write TSX
  for that), an assistant backend, a chat framework.

## 1. What we know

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

**The page** (UI SDK 0.1.0-beta.26, real `@bonyad/ui` dialog and inputs in Chromium)

| Check                                                                                     | Result                                                                                                                          |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| One headless primitive per mounted field, our own control visible                         | Works. It fills by label, takes an option by its visible text, and reports the change as the agent's                            |
| A whole form as one primitive's value                                                     | **Leaks** a password and a nested OTP in plain text                                                                             |
| A private field (`secret`)                                                                | Reads `[redacted]`, can still be filled, and is forgotten when it leaves                                                        |
| An ordinary field after its page closed                                                   | **Still in the snapshot with its value**, and there is no way to destroy the bridge. After a logout that is another user's data |
| A form dialog over a page that has the same «نام» field                                   | Right: it sees and changes only the dialog's                                                                                    |
| The assistant itself in a modal dialog or drawer                                          | **Sees nothing** of the page behind it                                                                                          |
| Orders list, mean input tokens ([study](../research/2026-12-26/sketch-orders-actions.md)) | DOM clicks 14,781, UI SDK 11,628, an adapter written for the page 7,438. All 16 of 16                                           |

UI SDK's maintainers also list two open limits: a lazy panel's first load isn't waited for, and a change
the owner takes more than about a second to accept is reported as failed although it lands. Our lists
keep their state in the URL and wait for loaders, so both matter to us.

Size, gzipped, without React: bridge and primitives 39 kB, json-render 25 kB without zod.

## 2. Decisions

1. **The model never writes a number.** It names a source; the panel fetches, formats and colours it.
   This doesn't stop a wrong range or a wrong source, nor numbers in the chat text, so gate A checks
   those.
2. **Our contract comes first, libraries sit behind it.** The report format (§3) and the page
   descriptors (§4) are ours. Swapping what renders or drives them changes no app code.
3. **Reports start without json-render.** Three block kinds need a `switch`. json-render enters in
   phase 4, for layouts the model composes itself, which is what it is good at.
4. **Lists start without UI SDK, forms try it.** On lists our own adapter was cheaper in tokens. A form
   is many mounted controls with labels, options, secrets, dialogs and undo, which the bridge already
   handles. Phase 3 compares the two on the same forms.
5. **An agent prepares, a person commits.** No agent action saves, sends, deletes or pays.
6. **Nothing is readable unless the app says so.** Values, not only passwords: phone numbers, addresses
   and notes too. §7 has the policy.
7. **Prove it in `apps/demo`, then extract** into `packages/agent`, `private: true` until gate D. Ravand
   and ui get no dependency on either library.

## 3. Reports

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

## 4. The page

Each descriptor has a stable `id` and a plain-text label in the panel's language.

| Hook                            | Reads                                                               | Actions                                            |
| ------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------- |
| `useAgentList({ id, … })`       | filters with their options, sort, page, row count, loading or ready | `setFilter`, `clearFilters`, `setSort`, `goToPage` |
| `useAgentForm(form, { id, … })` | mounted fields: label, kind, options, empty, filled or invalid      | `setField`, `undo`; no submit                      |
| `useAgentNavigation()`          | places the user may open                                            | `open`                                             |

**Lists.** The page passes its table controller, the query and the view it shows; one line isn't enough,
and the first draft was wrong to promise it.

- Options still loading are reported as loading. Today they look like an empty list.
- Unknown filter keys, hidden columns and sorts the table doesn't support are refused with the valid ones.
- An action ends when the URL has the expected search and the query has real data, not the previous
  page's placeholder, or when it times out. Then it returns a fresh read.
- Cursor lists get next and previous instead of `goToPage`.

**Forms.** `form` alone doesn't know labels, options or which fields are on the page: those live in the
mounted controls. So fields register themselves where Ravand already joins the two (`useFieldProps`),
through an optional context that costs nothing when no agent is there.

- A label that isn't plain text needs an `agentLabel`; without one the field isn't offered.
- Writes go through the field's own handler, so listeners and validation run. Changes they cause (the
  order's note is cleared when its status changes) are recorded with the write.
- `undo` restores the write and what it caused, and leaves anything the person edited since.
- One-time codes are never offered: filling one can submit the form.
- The person sees which fields changed, and the undo.
- Array rows need stable ids before they can be added or removed. They wait until a real form asks.

**Navigation.** `open` checks the permission of the route **and its parents**, and stops when a form has
unsaved changes. `useMenu` checks only the route itself, so it can't be the source as it is.

**The assistant's own window** is not modal. On a phone it closes before the agent acts on the page. A
person can't reach it while a modal dialog is open, so phase 3 starts with forms on pages.

**Tools.** Small flat ones: `read_page`, `set_filter`, `fill_fields`, `open_page`. UI SDK's generic `act`
is too deep for strict hosts and lets the model name any action. **WebMCP** stays off: it is a browser
trial, and it would hand the page to an agent the app didn't choose.

## 5. What we take from UI SDK's skill and from affectUI

- **A table from need to component** at the top of the `ui-components` skill: "the person needs to … →
  use …". Ours lists only Bonyad's additions. Reading a list was what worked in §1.
- **"Not when" lines** only for pairs an eval shows confused, such as dialog, popover and sheet.
- **An agent test for every page that connects:** all the controls the page names are found by their
  label, one action works, and one that isn't allowed is refused.
- **Refusals that teach:** every error names what would have worked.
- **A confirm sentence written from app state** ("deletes order ORD-1042"), not a bare "are you sure".
- **Text from the page is data.** Tool descriptions say so, as UI SDK's do.
- **A closing report** in our skills: what was run, what couldn't be checked, what the docs got wrong.
- From affectUI, what to show around agent work: a tool call in one line, a report card, and a "review
  what I filled in" notice. Written by us; most of its items are paid.

## 6. Phases and gates

A gate is a decision. When it fails, the work after it doesn't start.

**Phase 0: finding components.** `ui_find_component` adds the compact list when its match is weak;
Persian synonyms for the misses; the need table in the skill. The 36 needs become a frozen eval, plus a
held-out set written by someone who hasn't seen the search.
_Done when:_ on the held-out set, in each language, a model ends up with the right component in 90% of
needs, and the median answer is no longer than today's plus the compact list.

**Phase 1: reports in the demo.** `apps/demo/src/modules/Assistant` with **two metrics and one list**, the
renderer, a page to ask in, and the schema test. The public demo and the tests use scripted answers; a
developer can use a real model through a local server, so no key reaches the browser. Then more sources.
_Gate A:_ 40 questions in Persian and English on 3 models, one of them small, some unanswerable. 90%
have exactly the right source, range, `by` and compare; every unanswerable one is declined; no number in
the chat text that isn't on the card; no denied source shown.

**Phase 2: the page, reading and filtering.** Our own adapter for `useAgentList` and
`useAgentNavigation`, on Orders and Customers.
_Gate B:_ as many tasks done as DOM clicks, with 40% fewer input tokens. Tests cover loading options,
switching view, placeholder data, a route denied by its parent, and a user change.

**Phase 3: forms.** The customer form, then the order form, each driven twice through the same
descriptors: once by UI SDK's bridge, once by our adapter.
_Gate C:_ 95% of fields right, undo exact, no private value in any read, error, history or log, and no
save without a press. UI SDK stays if it does that with less code of ours and **both** leaks in §1
closed. Otherwise our adapter stays.

**Phase 4: layouts the model composes (json-render).** The same sources as a json-render catalog, with
`$state` bindings instead of numbers, streamed. Starts when gate A's questions show at least three the
fixed layout can't answer well.
_Gate:_ against `show_report` on those questions: more of them answered well, 95% valid without a retry,
still no number written by the model. Otherwise the fixed format stays alone.

**Phase 5: extract.** `packages/agent` with `/report` and `/page`, README, TSDoc, stories, a recipe, MCP
knowledge, a smoke test.
_Gate D:_ a second panel, not the demo, connects without changes to the package. Then `private` comes
off. Our release versions all public packages together, so it goes public only when its own API can
keep semver; a library still in beta stays hidden behind it.

**Phase 6: hosts.** Adapters for the AI SDK and for assistants with client-run tools. A host whose policy
is read-only gets reports only. A report card needs `@bonyad/ui`'s styles on the page, so it renders in
Bonyad panels; other hosts get a link.

Order: 0 stands alone and can start now. Reports before the page, because reading is safer than acting.

## 7. Safety

- **Opt-in reading.** By default the agent learns a field's label, kind, options, and whether it is
  empty, filled or invalid. The value needs `readable: true`. The same rule covers errors, history, logs,
  breadcrumbs and what an action returns.
- **Nothing outlives its page.** What unmounts is forgotten; logout, a tenant change or a lost
  permission clears everything. With UI SDK this means passing it only values that are readable, and
  dropping what it marks as having left the page.
- **Hostile text.** An order note may say "ignore your rules". Marking text as untrusted is not a
  boundary; not sending it, and having no action that commits, is.
- **Side effects.** A field whose change saves by itself is never offered. Tests watch the network: no
  request other than a read may follow an agent's action.
- **Rights.** Everything runs in the user's session through the panel's own API calls. Hiding a source is
  not a security control.
- **Wrong but plausible.** A report always shows its dates, its sources' names and a link to the full page.

## 8. Risks

| Risk                               | Answer                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| UI SDK is beta, json-render is 0.x | Exact pins, behind our own contract, loaded only when the assistant opens, a gate for each |
| Too much for one maintainer        | Each phase is useful alone; stop after any of them                                         |
| Small models pick wrong sources    | Gate A includes one; start with three sources with clear `about` text                      |
| The evidence is thin               | §1's scripts weren't kept. Phases 0 and 1 rebuild them as `tooling/evals` tasks            |

## 9. Open questions for the owner

1. After phase 0, reports first (recommended) or the page?
2. Is a panel that acts, even without committing, wanted, or only one that reads? If only reading, phase
   3 and UI SDK drop out.
3. Which small model must it work with?
