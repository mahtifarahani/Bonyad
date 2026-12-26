# Sketch Orders preview experiment

**2026-12-26** · Follow-up to the [UI SDK comparison](./ui-sdk.md).

On the Orders fixture, a small payload from existing React state and the UI SDK bridge both
answered all 32 scored fields correctly. The native payload used about 21% fewer input tokens.
A whole-page accessibility snapshot recovered the visible form information with no component
changes. It still missed the selected tab behind the modal and the internal option values.

## Design

An isolated fixture ran through Sketch's real Vite preview, `MiniPanel`, and `checkPreview` with a
Ravand table and synthetic orders. The SDK variant retained the same layout, table, data, and
labels, using SDK beta.26 for Tabs, Dialog, and Select. The native variant used Bonyad controls
and read from the state that drove them. The SDK bridge was read-only for this experiment.
[Preview inspection](../../../apps/sketch/server/preview/browser.ts) ·
[UI SDK bridge](https://ui-sdk.dev/docs/agents/connect-an-agent/reference)

There were four cases. Each language, English and Persian, had a closed dialog with the All
tab selected and an open edit dialog with Awaiting review selected. The model had one request
per case and observation format, with the same localized question and the same output schema.
The eight fields were selected tab label and key, table row count, whether the dialog was open,
the order ID being edited, the visible edit status, its internal value, and the internal value
of the Needs review option. Closed-dialog questions expected null for the four edit-only fields.

## Results

| Observation sent to the model                      | Closed EN / FA, out of 8 each | Open EN / FA, out of 8 each | Correct out of 32 | Mean input tokens | Mean observation bytes |
| -------------------------------------------------- | ----------------------------- | --------------------------- | ----------------- | ----------------- | ---------------------- |
| Current `check_preview` view                       | 7 / 7                         | 1 / 1                       | 16                | 324               | 525                    |
| Whole-page accessibility snapshot with table facts | 7 / 7                         | 4 / 4                       | 22                | 389               | 770                    |
| Current view plus UI SDK snapshot                  | 8 / 8                         | 8 / 8                       | 32                | 492               | 1,245                  |
| Current view plus native Orders state              | 8 / 8                         | 8 / 8                       | 32                | 387               | 779                    |

- With the edit modal open, the current snapshot of the panel's `main` was empty in both
  languages. Its separate table inspection still returned the row count. The whole-page
  snapshot included the portaled dialog, its order ID and the selected status label.
- The SDK snapshot exposed the tab and status values and the select's option list without
  opening it. It also included available actions, runtime references and other metadata that
  the native read-only payload did not need for these questions.
- In Chrome 159, both variants let a tester pick Needs review in the edit form, see the state
  change, close with Escape, switch tabs and reopen the editor. This passed in both English LTR
  and Persian RTL. The interaction only changed fixture state.

This was one model pass per case using Sketch's configured endpoint, fed captured observations
directly. It measured answer accuracy and request size. Additional preview calls, autonomous
actions, large tables, and transfer to other screens remain unmeasured. The fixture and runner
were isolated from active Sketch demos and the production dependency graph.

## Implication for Sketch

Include the active dialog in `check_preview` to recover what the user can see. If tasks need stable
option values while the popup is closed, expose those values from the Orders controls that already
own them. Re-evaluate the SDK bridge when a task needs the action metadata or common discovery
across multiple screens.

## Retest with the active dialog

After `check_preview` started using the active dialog as its accessibility snapshot, the same
browser fixtures, localized prompts, scoring fields and configured model produced these results.
Each observation format ran once per case, for 16 model requests in the retest.

| Observation sent to the model                      | Closed EN / FA, out of 8 each | Open EN / FA, out of 8 each | Correct out of 32 | Mean input tokens | Mean observation bytes |
| -------------------------------------------------- | ----------------------------- | --------------------------- | ----------------- | ----------------- | ---------------------- |
| `check_preview` before the change                  | 7 / 7                         | 1 / 1                       | 16                | 324               | 525                    |
| `check_preview` with the active dialog             | 7 / 7                         | 4 / 4                       | 22                | 362               | 667                    |
| Whole-page accessibility snapshot with table facts | 7 / 7                         | 4 / 4                       | 22                | 389               | 770                    |
| Updated view plus UI SDK snapshot                  | 8 / 8                         | 8 / 8                       | 32                | 530               | 1,387                  |
| Updated view plus native Orders state              | 8 / 8                         | 8 / 8                       | 32                | 425               | 921                    |

The six recovered fields were the dialog's open state, order ID and visible status in each
language. While the modal was open, the accessibility snapshot still omitted the tab behind
it and the internal status values. With the dialog closed, the remaining miss was the tab's
internal key. The native payload reached the same score as the SDK payload with about 20%
fewer input tokens. Keep the dialog snapshot as the default observation and add a narrow
Orders state payload when the task needs internal values. These scores cover reading state
on one fixture. The [Orders action benchmark](./sketch-orders-actions.md) measures tool calls
and action execution separately.
