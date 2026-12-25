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

1. Run the shadcn CLI pinned in `shadcn.lock.json` (style `base-vega`, `rtl`, Tabler icons) in a
   throwaway project.
2. Apply one codemod: `cva` → `tv`, and the `cn` package → `cn` from `tailwind-variants`.
3. Wire built-in component strings to `UiStringsContext` (`src/lib/ui-strings.tsx`, with English
   and Persian built in; `i18n/components.fa.json` is the shadcn Persian dictionary) and translate
   Storybook examples with `i18n/examples.fa.json`. Component and variant names stay English.
4. Apply `patches/*.patch`.
5. Write the files, plus Storybook's examples and stories.

`pnpm shadcn:check` (CI) fails on any difference.

- **Adding a component:** add its name to `shadcn.lock.json` and run `pnpm shadcn:sync`. Its
  official `<name>-example` becomes its Storybook story.
- **Updating shadcn:** bump `shadcn` in the lock file, run sync, read the diff, then run the
  Storybook tests.
- **A bug in a generated file:** add `patches/<component>-<what>.patch`, a unified diff against
  the generated file whose first lines say why it exists and when to remove it. Report the bug
  upstream, and remove the patch once shadcn fixes it. Today's patches:
  - `button` and `toggle`: resolve a state-function `className` before calling `tv`;
  - `calendar`: pass `ref={ref}` in `CalendarDayButton` (upstream bug in the `base-*` styles);
  - `sidebar`: physical border and offcanvas rail (shadcn's RTL output put them on the outer
    edge), and `side` defaults to the inline start.
- **English text in a new or updated example:** after a sync, run
  `node scripts/i18n.mjs ../../apps/storybook/src/examples/*.tsx` and add Persian for the new
  keys in `i18n/examples.fa.json`. A sync warns about keys no file uses any more.

## Writing a Bonyad addition

Make it look and behave like the raw components:

- **File and markup:** one file in `src/components/bonyad/<name>.tsx`; function components;
  `data-slot` on the root; `cn()` and `tv()` from `tailwind-variants`; logical classes only
  (`ms-`, `ps-`, `start-`).
- **Building blocks:** use only `@/components/ui/*`, Base UI, `@/components/bonyad/locale`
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
  - axe passing with no baseline entry;
  - a row in the README table.

If shadcn later ships a component that does the same job, it replaces the addition.
