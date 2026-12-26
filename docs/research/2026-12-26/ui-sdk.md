# UI SDK and Bonyad

**2026-12-26** · Tested `@ui-sdk/react` and `@ui-sdk/core` at `0.1.0-beta.26`.

> **Superseded on 2026-12-27.** The owner moved `@bonyad/ui` to UI SDK. Shadcn's CLI now has an
> official `ui-sdk` base, so the generation pipeline needs no port of its own. The findings about the
> calendar, the beta releases and the agent bridge below still hold.

Keep shadcn on Base UI as the foundation of `@bonyad/ui`. If Sketch needs richer component state,
compare the UI SDK bridge with Sketch's existing accessibility snapshot on one screen before
considering a change to the UI package.

## What adoption would mean

UI SDK provides headless component behavior and a runtime bridge that reports registered components,
their values, and available actions. A separate React adapter sits on its core. The React package
requires React 19, which Bonyad already uses. The published release tested here is a beta.
[React documentation](https://ui-sdk.dev/docs/react) ·
[Agent bridge](https://ui-sdk.dev/docs/agents/connect-an-agent) ·
[Published package](https://registry.npmjs.org/@ui-sdk%2freact/latest)

The Bonyad contract includes shadcn markup, Base UI prop types, logical Tailwind classes, patched
mobile overlays, and generated Storybook and landing examples. There are 35 generated UI files
with direct Base UI imports. A replacement would require a maintained port in the generation
pipeline, plus compatibility work for types, DOM selectors and interaction defaults. Shadcn's
official bases are Base UI and Radix.
[Bonyad structure and API](../../specs/2026-12-01-bonyad-structure.md) ·
[Shadcn sync](../../../packages/ui/scripts/sync-shadcn.mjs) ·
[Shadcn's Base UI announcement](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)

Ravand's TanStack Router, Query, Form and Table would still own panel routing, data and state.
The migration would reach Ravand through its UI consumers, especially field controls, overlays,
layout triggers and action menus. Bonyad's Jalali calendar would still need its own implementation.
The tested SDK's date formatter falls back to Gregorian for Persian-calendar locales, even though
it can localize the labels and digits. A Gregorian ISO wire value is compatible with rendering
a Jalali calendar. The gap is in the rendered calendar and date input behavior.
[Ravand](../../../packages/ravand/README.md) ·
[Bonyad Jalali Calendar](../../../packages/ui/src/components/bonyad/jalali-calendar.tsx) ·
[UI SDK Date Picker](https://ui-sdk.dev/docs/react/components/date-picker)

## Chromium spike

The isolated Vite fixture rendered Persian order tabs and an edit dialog twice, using current
Bonyad source and the published SDK. Both variants loaded Bonyad's stylesheet. The SDK variant
used a small CSS rule for the centered panel and SDK's built-in sheet behavior. Tests used
Chromium 140, Playwright 1.55, and axe through `@axe-core/playwright`. No SDK packages were
added to the repository.

| Check                    | Bonyad                                                                                            | UI SDK beta.26                                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tab arrows, Persian copy | Correct with LTR and RTL document direction. Also works with RTL supplied by React context alone. | Correct with LTR and RTL document direction. With only the Base UI direction provider, the SDK follows the LTR DOM.                                                                                                     |
| Tab activation           | Arrow moves focus. Enter selects.                                                                 | Arrow selects by default. Setting `activation="manual"` matched Bonyad in the fixture.                                                                                                                                  |
| Selected tab markup      | `[data-slot="tabs-trigger"][data-active]`                                                         | `[data-slot="tabs-tab"][data-selected]`. Bonyad's overflow-scroll patch queries the first selector.                                                                                                                     |
| Dialog presentation      | Bottom sheet below 768 px on mouse and touch.                                                     | `auto` is a sheet at 640 px or less with a coarse pointer. It stayed centered at 641 px and 767 px on touch, and at 640 px on mouse. Selecting `presentation` explicitly by width worked at 767 px and 768 px on mouse. |
| Dialog accessibility     | Escape closed and restored trigger focus. Zero axe violations in the tested cases.                | Same results for this fixture, in both panel and sheet presentations.                                                                                                                                                   |
| Runtime snapshot         | The SDK returned an empty snapshot on the Bonyad-only screen.                                     | Reported the selected tab's value and whether the dialog was open. The native help link and the Bonyad button were visible in the accessibility snapshot and absent from the SDK snapshot.                              |

The spike ran 25 cases, including 18 dialog cases. It covered keyboard behavior and the
presentation chosen at open. Nested overlays, resizing while open, field validation, touch
gestures and screen reader announcements need separate coverage for a package migration.
[SDK Tabs](https://ui-sdk.dev/docs/react/components/tabs) ·
[SDK Dialog](https://ui-sdk.dev/docs/react/components/dialog) ·
[Bonyad Tabs](../../../packages/ui/src/components/ui/tabs.tsx) ·
[Bonyad mobile overlay styles](../../../packages/ui/src/styles/phone-drawer.css)

## Where to try it

Sketch already has `check_preview` with an accessibility tree and table facts. The SDK bridge can
add stable option values and component state for controls backed by its primitives. It does not
automatically supply state for Bonyad controls or TanStack tables. The WebMCP path is a separate
integration, and the SDK's ChatGPT guide requires the page to be opened at the top level for tool
discovery.
[Sketch preview inspection](../../../apps/sketch/server/preview/browser.ts) ·
[WebMCP guide](https://ui-sdk.dev/docs/agents/connect-an-agent/guide#if-the-tools-dont-appear)

Use the Orders screen for the next comparison. Give the agent the same tasks with and without a
read-only payload for the selected tab, order status, and open edit dialog. Compare successful
answers, preview calls, and payload size in Persian and English. A Bonyad-native payload sourced
from the existing page state provides a baseline for deciding whether the SDK bridge earns the
extra dependency for that screen.
[Orders page](../../../apps/demo/src/modules/Orders/Page.tsx)
