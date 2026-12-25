# Testing

## Commands

| Command                                             | What it runs                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------- |
| `pnpm test`                                         | Vitest in `packages/ui` and `packages/ravand` (jsdom)               |
| `pnpm check-types` · `pnpm lint`                    | TypeScript 7; oxlint + oxfmt                                        |
| `pnpm shadcn:check`                                 | the raw shadcn files equal the CLI output + codemod + patches       |
| `pnpm test:storybook`                               | build Storybook, then axe on every story                            |
| `pnpm --filter @bonyad/storybook test:interactions` | keyboard behaviour in real Chromium                                 |
| `pnpm api:check` · `pnpm api:update`                | the public types against `packages/{ui,ravand}/api.snapshot.txt`    |
| `pnpm smoke` (or `pnpm smoke next`)                 | the packed packages in empty Vite, panel and Next.js apps           |
| `pnpm test:visual:baselines`                        | record the Linux screenshot baselines in Docker (CI's image)        |
| `CHECK=1 SKIP_BUILD=1 pnpm test:visual:baselines`   | compare with the baselines in Docker, write nothing                 |
| `pnpm --filter @bonyad/demo test:e2e`               | the demo panel end to end, after `pnpm --filter @bonyad/demo build` |

## Layers

| Layer          | Files                                                           | Catches                                                                           |
| -------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ui behaviour   | `packages/ui/src/components/bonyad/*.test.tsx`, `lib/*.test.ts` | value contracts, locale & Persian digits, keyboard, Jalali and Gregorian dates    |
| Generated code | `packages/ui/src/test/generated.test.tsx`                       | the codemod left no cva/`cn`; each patch still works                              |
| Ravand         | `packages/ravand/src/**/<Name>.test.tsx`                        | fields in a real form, tables in a real router, layouts, dialogs                  |
| a11y           | Storybook a11y project, demo e2e                                | see `accessibility.md`                                                            |
| Visual         | `apps/storybook/tests/visual.spec.ts`                           | any pixel change in any story, light and dark                                     |
| End to end     | `apps/demo/tests/panel.spec.ts`                                 | every Ravand recipe against a mock API, in Chromium, Firefox and WebKit           |
| Public API     | `scripts/api-snapshot.mjs`                                      | a changed export, prop or type                                                    |
| Fresh install  | `tooling/smoke/run.mjs`                                         | what only a new user meets: peers, declarations, missing files, server components |

## Browsers

The keyboard tests and the demo run in Chromium, Firefox and WebKit: install them once with
`pnpm --filter @bonyad/storybook exec playwright install`. When one does not start on your system
(this Firefox build doesn't on macOS 27), run only the others with `--project`, and leave it to CI.
The tests serve the built sites on ports of their own, never on a dev server's, so build first.
Photos in shadcn's examples are replaced by a grey image: no test needs the internet.

## Helpers

- `packages/ravand/src/test/renderField.tsx` renders one field in a real form (`locale` defaults
  to `'fa-IR'`). `submit()` clicks «ذخیره» (or `Save`); `onSubmit` receives the value.
- `packages/ravand/src/test/renderList.tsx` renders a list page with a memory router, a query and
  `useAppTable` over a fake API. `search()` reads the URL.
- `packages/ravand/src/test/renderApp.tsx` renders a small panel: a guard, a menu, tabs and a
  denied route.

## jsdom's limits

Some things only a browser can test: Base UI measuring (slider thumbs stay hidden), DayPicker's
focus handling, caret positions. Assert the wiring in Vitest (`aria-labelledby` points to the
label), and the behaviour in `interactions.spec.ts` or the demo's end-to-end tests.

## Base UI in jsdom

- A `Select` option is picked with the full pointer sequence: `pointerDown`, `mouseDown`,
  `pointerUp`, `mouseUp`, `click`.
- `showModal` returns a promise that settles when the modal resolves. Don't return it from `act`:
  `act(() => { void showModal(X) })`.
