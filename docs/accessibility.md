# Accessibility

The goal is WCAG 2.2 AA, in RTL and LTR, with a keyboard.

## What checks it

| Check                     | Where                                                 | Scope                                                |
| ------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| axe, light and dark       | `apps/storybook/tests/a11y.spec.ts`                   | every story                                          |
| axe on whole pages        | `apps/demo/tests/panel.spec.ts`                       | every demo page, including open dialogs and popovers |
| keyboard in real Chromium | `apps/storybook/tests/interactions.spec.ts`, demo e2e | DayPicker arrows in RTL, caret in grouped numbers, … |
| roles, names, keyboard    | Vitest + Testing Library next to each component       | each component and field                             |

Some of shadcn's own example content breaks rules (icon-only buttons without a label, inputs
without a label). Those rule ids are listed per story in `apps/storybook/tests/a11y-baseline.json`.
The baseline only shrinks: a new violation fails, and a fixed one must be removed from the file.
Stories for Bonyad's own components may not have baseline entries.

## Rules that came from real findings

- **Contrast.** shadcn's neutral `--muted-foreground` (4.34:1 on `--muted`) and light
  `--destructive` (4.0:1 on its tint) fail AA, so the theme fixes both.
- **One `main`.** `SidebarInset` is the page's `<main>`; never nest another inside it.
- **Landmarks.** The sidebar is named navigation; error pages render an `h1`.
- **Every popup has a name.** A `PopoverContent` or dialog without a title needs an `aria-label`.
- **A spinner inside a button** is `aria-hidden`, and the button carries `aria-busy`.
- **A toggle** keeps one label and reports its state with `aria-pressed`.
- **Selection checkboxes** have localized labels (`Select row` / «انتخاب ردیف», `Select all rows on this page` / «انتخاب همهٔ ردیف‌های این صفحه»).
