# Moving to version 2

`@bonyad/ui` 2 is built on [UI SDK](https://ui-sdk.dev) in place of Base UI. The components, their names and their look are the same. What changed is what came from Base UI itself: a few props, the parts that existed only for it, and the `data-slot` names.

An app that only composes the components mostly needs the first table, and TypeScript points at nearly every line of it.

## Change these in your code

| Before                                                                                               | Now                                                                       |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `nativeButton={false}`                                                                               | Remove it: `render={<Link … />}` is enough                                |
| `<TooltipProvider>`                                                                                  | Remove it. The delay is `delay` on `<Tooltip>`                            |
| `DialogPortal`, `DropdownMenuPortal` and the other `*Portal` parts                                   | Remove them: popups open in the browser's top layer                       |
| `onClick` on a menu item, `closeOnClick`                                                             | `onSelect`, `closeOnSelect`                                               |
| `<Checkbox indeterminate>`                                                                           | `checked="indeterminate"`                                                 |
| `<InputOTP onChange onComplete>`                                                                     | `onValueChange`, `onValueCommit`. `pattern` is a `RegExp`                 |
| `setApi`, `useCarousel`, `CarouselApi`, `opts`                                                       | `createCarouselController()` and the `controller` prop; `align` is a prop |
| `ComboboxCollection`, `SelectScrollUpButton`, `SelectScrollDownButton`                               | Remove them                                                               |
| `<Select items={{ a: 'A' }}>`                                                                        | `items` is an array: `[{ value: 'a', label: 'A' }]`                       |
| Imports from `@base-ui/react`, `cmdk`, `embla-carousel-react`, `input-otp`, `react-resizable-panels` | Use the `@bonyad/ui` component; the package no longer installs them       |

## Behaves differently

- **Tabs:** the arrow keys select a tab at once. `activation="manual"` on `<Tabs>` brings back focus first, then Enter. Ravand's `TabLayout` sets it, since its tabs are pages.
- **Non-modal sheets** stay open on a press outside. Add `closeOnOutsidePress` to close them.
- **Tooltips** stay in the page, hidden, while they are closed. A test that looks for a text with `getByText` may find the tooltip too: look for the role and name.
- **A press on a closing drawer's backdrop** does nothing. A test waits until the drawer has left the page.
- **Toasts** stay usable over every overlay, menus and selects included.

## CSS and tests that use `data-slot`

The parts of a menu are one component now, wherever the menu opens from.

| Before                                                                              | Now                                                                |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `dropdown-menu-content`, `context-menu-content`, `menubar-content`, `*-sub-content` | `menu-content`                                                     |
| `dropdown-menu-item`, `context-menu-item`, `*-checkbox-item`, `*-radio-item`        | `menu-item`, `menu-checkbox-item`, `menu-radio-item`               |
| `dropdown-menu-trigger`                                                             | `menu-trigger`                                                     |
| `tabs-trigger`, `tabs-content`                                                      | `tabs-tab`, `tabs-panel`                                           |
| `accordion-content`, `collapsible-content`                                          | `accordion-panel`, `collapsible-panel`                             |
| `sheet-content`, `dialog-overlay`                                                   | `dialog-content` (a sheet also has `data-side`), `dialog-backdrop` |
| `radio-group-item`, `slider-range`                                                  | `radio`, `slider-indicator`                                        |
| `input-otp-slot`, `input-otp-group`                                                 | `otp-input-slot`, `otp-input-group`                                |
