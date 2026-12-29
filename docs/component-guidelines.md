# Component guidelines (`@bonyad/ui`)

## Two kinds of component

| Folder                   | Made by                         | Edit by hand?                                               |
| ------------------------ | ------------------------------- | ----------------------------------------------------------- |
| `src/components/ui/`     | `pnpm shadcn:sync` (shadcn CLI) | **Never.** Change the lock file, the codemod or add a patch |
| `src/components/bonyad/` | people, in shadcn's style       | Yes                                                         |

Both are exported flat: `@bonyad/ui/<file-name>`. A name may exist only once (`check-exports.mjs`
fails otherwise).

## The raw components

`scripts/sync-shadcn.mjs` regenerates them:

1. Run the shadcn CLI pinned in `shadcn.lock.json` (style `ui-sdk-vega`, `rtl`, Tabler icons) in a
   throwaway project.
2. Apply one codemod: `cva` → `tv`, and the `cn` package → `cn` from `tailwind-variants`.
3. Wire built-in component strings to `UiStringsContext` (`src/lib/ui-strings.tsx`, with English
   and Persian built in; `i18n/components.fa.json` is the shadcn Persian dictionary) and translate
   Storybook examples with `i18n/examples.fa.json`. Component and variant names stay English.
4. Apply `patches/*.patch`. The ones in `patches/examples/` are for the English examples, before step 3
   makes them Persian, so one patch serves Storybook and the docs.
5. Write the files, plus Storybook's examples and stories.

`pnpm shadcn:check` (CI) fails on any difference.

- **Adding a component:** add its name to `shadcn.lock.json` and run `pnpm shadcn:sync`. Its
  official `<name>-example` becomes its Storybook story.
- **Updating shadcn:** bump `shadcn` in the lock file, run sync, read the diff, then run the
  Storybook tests.
- **A bug in a generated file:** add `patches/<component>-<what>.patch`, a unified diff against
  the generated file whose first lines say why it exists and when to remove it. Report the bug
  upstream, and remove the patch once shadcn fixes it. A component has at most one patch of its own.
- **English text in a new or updated example:** after a sync, run
  `node scripts/i18n.mjs ../../apps/storybook/src/examples/*.tsx` and add Persian for the new
  keys in `i18n/examples.fa.json`. A sync warns about keys no file uses any more.

## On a phone every overlay is a drawer

Below 768px (the line of `useIsMobile`) everything that opens over the page is a drawer at the bottom
of the screen, full width, near the thumb: `DropdownMenu` and its submenus, `ContextMenu`, `Menubar`,
`NavigationMenu`, `Select`, `Combobox`, `Autocomplete`, `Popover`, `DatePicker`, `DateRangePicker`, `Dialog`,
`AlertDialog`, `CommandDialog`, `Sheet` and the `Sidebar`. The visitor closes it by pulling it down,
tapping outside, or Escape.

An app does nothing for this. It writes a `DropdownMenu` and gets a menu on a desktop and a drawer on a
phone, with the same markup, roles, keyboard and focus. So never swap a component for `Drawer` with
`useIsMobile`, and never set an overlay's place on a phone by hand.

- `src/styles/phone-drawer.css` gives the place, the motion and rows a thumb can hit.
- `usePhoneDrawer()` (`src/components/bonyad/shared/phone-drawer.tsx`) says when to pass
  `presentation="sheet"` to UI SDK, which then moves, drags and closes the drawer itself. Where UI SDK
  has no sheet (alert dialogs, context menus, the menubar), `withPhoneDrawerGrip(children)` puts a
  grip first in the popup, and the grip does that work. A new overlay component uses one of the two.
- A drawer has a centred title and no ✕. Pass `showCloseButton` to `DialogContent`, `SheetContent` or
  `DrawerContent` only where a phone needs it; then it is one round button (`overlay-close`), level
  with a title at the start. Never draw another one.
- Pulling a drawer down or pressing beside it closes it, a confirm too (as Cancel).
- `Combobox` shows its value in a button on a phone, and its search field is inside the drawer: the
  keyboard would cover a list that opens below the input.
- `TriggerMenu` (`@` and `/` in a text) is exempt: its list stays at the caret. Focus stays in the
  text and the keyboard is open, so a drawer would cover the sentence it belongs to and take the
  focus from it; UI SDK has no sheet for it either. The list opens above or under the line, in the
  part of the page the keyboard leaves free, with rows a thumb can hit.
- `Tour` dims the page itself, around the element it explains. Its drawer stands above that element when
  it is at the bottom of the screen, as a bottom navigation is.
- Tooltips, hover cards and toasts stay as they are. A phone has no hover, so what a hover card says
  must also be reachable another way.

`src/test/generated.test.tsx` fails when an overlay has no grip, and Storybook's
`tests/phone-drawer.interactions.spec.ts` checks the place of each one in a real browser, and
`tests/overlays.interactions.spec.ts` every overlay in the built Storybook, alone and in a form dialog:
inside the window, its last item in reach, one Escape or press for one overlay, focus back. A new overlay
gets a row there and in `src/stories/tests/overlays.stories.tsx`, and its `onOpenChange` goes through
`closeTopOnly`.

## Writing a Bonyad addition

Make it look and behave like the raw components:

- **File and markup:** one file in `src/components/bonyad/<name>.tsx`; function components;
  `data-slot` on the root; `cn()` and `tv()` from `tailwind-variants`; logical classes only
  (`ms-`, `ps-`, `start-`).
- **Building blocks:** use only `@/components/ui/*`, UI SDK, `@/components/bonyad/locale`
  (`useLocale`), `@/lib/locale`, `@/lib/ui-strings`, and (only for Persian-specific components)
  `@/lib/persian`.
- **Language and direction stay separate:** never choose text, digits, currency, or calendar from
  reading direction (`useDirection`). Read formatting from `useLocale()` and strings from
  `useUiStrings()`. Any new built-in string goes into `UiStrings` (`src/lib/ui-strings.tsx`) in
  both English and Persian.
- **Values:**
  - `value` / `defaultValue` / `onValueChange` with a machine-friendly value: `number | null`,
    an ISO date `"yyyy-MM-dd"`, or `File[]`;
  - every other prop goes to the focusable element, so `id`, `aria-invalid`, `onBlur` and
    `disabled` work with `Field`;
  - validation (size, type, range) belongs to the form's schema, not the component.
- **Accessibility:**
  - a popup (`PopoverContent`, dialogs) has an accessible name;
  - focus starts somewhere useful (a picker opens on the selected day);
  - toggles use `aria-pressed` with one fixed label.
- **TSDoc** on every export, with an `@example`.
- **Done means:**
  - `<name>.test.tsx` next to the file, covering the value contract and keyboard;
  - a hand-written story in `apps/storybook/src/stories/bonyad/` with Persian content and fixed
    dates;
  - axe passing;
  - a row in the README table.

If shadcn later ships a component that does the same job, it replaces the addition.
