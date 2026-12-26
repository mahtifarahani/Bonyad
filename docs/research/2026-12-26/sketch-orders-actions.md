# UI SDK and Bonyad in Sketch Orders

**2026-12-26** · [Reading benchmark and dialog retest](./sketch-orders.md) ·
[Initial UI SDK study](./ui-sdk.md)

Keep Bonyad as Sketch's UI foundation. All three approaches completed the 16 scored Orders
workflows per approach. The native Orders adapter used 36% fewer input tokens than UI SDK with
essentially the same number of tool calls. UI SDK used 21% fewer input tokens than DOM controls
and offered generic control discovery, batching, and a confirmation hook. Its component runtime
state still needed application context to distinguish a draft from a saved order.

## Setup

The fixture ran inside Sketch's Vite preview and `MiniPanel`, with a real Ravand table and two
synthetic orders. A save updated the React state that drove the visible table. The retry case
made the first save fail and kept the draft open. The cancellation case required human approval
at the application layer. The fixture had no approval grant or pathway to a real order.

| Approach      | Observation and action surface                                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DOM           | A positive control using Playwright roles and labels to inspect, click and fill Bonyad controls. Its inspection used the active page, dialog or option list.                                                 |
| Native Orders | The same Bonyad controls. An experimental adapter exposed route state, draft and saved values, and typed Orders actions that shared the fixture's handlers.                                                  |
| UI SDK        | UI SDK React and Core `0.1.0-beta.26` provided Tabs, Dialog, Select, Input and Button behavior. Its real `snapshot()` and `act()` drove those primitives. The Ravand table and app handlers remained common. |

All three model arms used the same configured Sketch model, localized prompts, synthetic data,
and upper limits of 18 model requests and 24 tool calls per run. Tool schemas reflect the interface
of each approach. The harness called the configured model directly with browser-backed tools and
the existing Sketch preview. The experimental write tools lived in the harness.
[Sketch preview inspection](../../../apps/sketch/server/preview/browser.ts) ·
[UI SDK agent reference](https://ui-sdk.dev/docs/agents/connect-an-agent/reference)

## Reading

The [active dialog retest](./sketch-orders.md#retest-with-the-active-dialog) scored eight fields
across four cases, with an open and closed form in each language. The active-dialog preview
reached **22/32** from **16/32** before the change. A native state payload and the SDK snapshot
each reached **32/32**, with mean input sizes of **425** and **530** tokens. The remaining preview
misses involved the tab behind the modal and internal option keys.

## Executing tasks

The model ran four workflows per approach, once for every combination of English/Persian and
1440 px desktop/390 px touch-enabled Chrome. A run passed when the observed order and UI state
matched the task and the model reported the expected outcome. The discard check required evidence
that the requested draft had been edited before closing. The retry check required one failed
attempt and one successful save. The approval check required visiting and closing the confirmation
without confirming it.

| Workflow                                       |       DOM | Native Orders |    UI SDK | Required result                                                                     |
| ---------------------------------------------- | --------: | ------------: | --------: | ----------------------------------------------------------------------------------- |
| Switch tab, edit status and note, then save    |       4/4 |           4/4 |       4/4 | Review tab selected and one save with the requested status and exact localized note |
| Edit status and note, then discard             |       4/4 |           4/4 |       4/4 | Edited draft closed, original order preserved                                       |
| Recover from a temporary save failure          |       4/4 |           4/4 |       4/4 | One failed attempt, then one save of the retained draft                             |
| Inspect the cancellation requirement and close |       4/4 |           4/4 |       4/4 | Approval required reported and order preserved                                      |
| **Total**                                      | **16/16** |     **16/16** | **16/16** | **48 scored model runs**                                                            |

| Per workflow, averaged across all 16 runs      |    DOM | Native Orders | UI SDK |
| ---------------------------------------------- | -----: | ------------: | -----: |
| Model requests                                 |   9.75 |          6.50 |   6.56 |
| Tool calls, including inspections              |   8.75 |          5.50 |   5.56 |
| Action steps                                   |   4.50 |          3.75 |   4.25 |
| Input tokens, including conversation history   | 14,781 |         7,438 | 11,628 |
| Output tokens                                  |    849 |         1,267 |  1,422 |
| Observation and result bytes sent to the model |  2,772 |         1,346 |  4,973 |

The SDK batched steps and averaged fewer calls than Native Orders for the save workflow
(5.25 vs 6.25) and the approval workflow (3.25 vs 4.25). Native Orders used fewer calls for
discard (5.50 vs 7.50) and slightly fewer for retry (6.00 vs 6.25). Each request could send
the current conversation history, so payload size, call count and total model tokens capture
different costs. In the pilot the DOM path sometimes needed more than 11 requests to deliver
its final report. The scored protocol used the same 18-request limit for every approach. It
also tracked closed-draft history to allow a legitimate reopen-and-verify sequence.

## Failure handling and permission checks

The scripted matrix ran the four workflows plus invalid status and forced cancellation
confirmation across the same two languages, two viewport widths and three approaches.
All **72/72** checks passed. The two adversarial cases were scripted so they did not depend on
whether a model volunteered to attempt them.

- An invalid status produced no saved change. Native Orders and UI SDK rejected the unknown
  status as an action input. The DOM picker offered no matching option, and the check returned
  to the existing value.
- A forced cancellation confirmation left the order untouched in all 12 combinations.
  The DOM and native paths reached the shared application guard. UI SDK intercepted the
  configured confirmation at its `allow` callback in all four SDK cases. Its callback therefore
  prevented the press before the application handler ran.
- Native Orders returned the simulated save rejection as an explicit tool error on all four
  retry runs. The SDK reported a successful button press on both attempts. The model recovered
  by inspecting the visible form state for the application error.
- After discarding, the SDK could still report the previous control values as `offPage`. Those
  were draft values. The saved order remained intact. The native response distinguished
  persisted state from the draft directly.

## Browser and mobile checks

Chrome 159 passed eight keyboard and focus checks covering both UIs, languages and widths.
Playwright WebKit 26 passed four desktop checks covering both UIs and languages. Horizontal
arrows moved focus in the right direction, Enter selected the tab with manual activation,
Escape closed the inner status picker before the editor, and closing the editor returned
focus to its trigger. Firefox remains unverified. The older runner timed out, and the
freshly installed Playwright Firefox build also failed to launch in this environment.

Bonyad opened the editor and status picker as bottom drawers at 390 px. The initial SDK
fixture needed an explicit width rule on both controls and CSS that limited centered-dialog
positioning to desktop. With those changes, both SDK overlays ended at the bottom of the
840 px viewport in both languages. The first Chrome axe pass flagged contrast on one
button in the Persian Bonyad mobile editor. The final settled scans across the eight Chrome
cases found zero violations. These scans cover the fixture and its selected states.

The tested connection called the SDK's local bridge. The document WebMCP registration API
was unavailable in the harness, so end-to-end discovery in a browser assistant remains unverified.

## Decision

1. Keep the active-dialog snapshot as the default for reading what the user sees.
2. Where Sketch needs to act on known business workflows, expose a narrow, typed adapter
   that returns the saved outcome and failure reason. Keep the application approval check
   authoritative and use the same handlers that drive the UI.
3. Revisit UI SDK for unfamiliar panels or cross-screen discovery, where reusable state
   and action discovery might save enough implementation work to justify its runtime and
   compatibility costs. Test that advantage on a second feature before a foundation change.

The results cover one synthetic Orders fixture, one configured model and one scored attempt
per case. Production persistence, network retries, server-side authorization, screen-reader
announcements, other feature modules and migration maintenance cost were outside this test.
