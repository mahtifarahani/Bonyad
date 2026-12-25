# Accessibility

`@bonyad/ui` targets **WCAG 2.2 AA** across both RTL and LTR layouts, in light and dark themes, with full keyboard navigation. Every component builds on [Base UI](https://base-ui.com) primitives and is verified with automated `axe-core` audits in light and dark modes, unit tests for ARIA roles and names, and real-browser Chromium keyboard tests.

## What `@bonyad/ui` handles for you

### Verified WCAG AA color contrast

Bonyad's default OKLCH theme (`@bonyad/ui/styles.css`) corrects contrast shortfalls in stock neutral themes so text meets WCAG AA (`4.5:1`) and non-text UI controls meet `3:1` in both themes:

- **Light mode:**
  - `--primary-foreground` on `--primary`: `5.10:1` (`6.16:1` on hover)
  - `--primary` on `--background`: `4.78:1`
  - `--secondary-foreground` on `--secondary`: `16.6:1`
  - `--muted-foreground` on `--muted`: `5.26:1` (`5.63:1` on `--background`)
  - `--destructive` on its soft tint: `4.5:1+`
  - `--control-border-strong` (checkboxes, radios) on white: `3.64:1`
- **Dark mode:**
  - `--primary-foreground` on `--primary`: `6.42:1`
  - `--primary` on `--card`: `6.13:1` (`5.75:1` on `--popover`)
  - `--muted-foreground` on `--popover`: `7.03:1`
  - `--destructive` on its 20% tint: `4.9:1+`

Floating popups keep `--popover` opaque beneath their frosted `backdrop-filter` so foreground text contrast remains deterministic regardless of what scrolls behind them. If you override theme tokens in your app, re-check these foreground/background pairs against AA thresholds.

### Reduced motion

`surfaces.css` respects `@media (prefers-reduced-motion: reduce)`. When a user prefers reduced motion, active press scaling (`scale: none`) is disabled on buttons, toggles, pagination links, checkboxes, radio items, switch thumbs, and slider thumbs, and thumb transition durations drop to `0.01ms`.

### Localized screen-reader labels

Wrapping your app in `LocaleProvider` from `@bonyad/ui/locale` (or `RavandProvider` in a panel) localizes built-in accessible labels—including dialog close buttons (`Close` / `بستن`), loading spinners (`Loading` / `در حال بارگذاری`), pagination links, carousel controls, and mobile sidebar triggers—from the active `locale` (not from `dir`). English and Persian strings ship built in; for another language or custom wording, pass `strings` to `LocaleProvider` (or `uiStrings` to `RavandProvider`). Always set `<html lang>` (for example `en`, `fa`, `de`, `ar`) to match your content so screen readers select the correct voice and pronunciation rules (see [Languages and direction](/docs/persian)).

### RTL keyboard navigation

Bonyad patches upstream primitives where RTL keyboard behavior would otherwise break:

- **[`Calendar`](/docs/ui/calendar) and [`JalaliCalendar`](/docs/ui/jalali-calendar):** DOM focus properly follows DayPicker's active day button (`ref` forwarded to `CalendarDayButton`), and arrow keys follow the active reading direction—in RTL, `ArrowLeft` moves to the next day and `ArrowRight` moves to the previous day.
- **[`DatePicker`](/docs/ui/date-picker) and [`DateRangePicker`](/docs/ui/date-range-picker):** opening the popover from the keyboard moves initial focus straight onto the selected day (or today) and restores focus to the trigger button when closed.
- **[`Carousel`](/docs/ui/carousel):** horizontal arrow keys follow visual slide order in both RTL and LTR.
- **[`NumberInput`](/docs/ui/number-input) and [`MoneyInput`](/docs/ui/money-input):** editing digits inside a thousands-grouped number restores the caret to the exact digit position before the next keystroke.
- **[`FileDropzone`](/docs/ui/file-dropzone):** keeps the hidden `<input type="file">` out of the tab order (`tabIndex={-1}`, `aria-hidden`) and forwards `id` to the visible trigger button; chosen files render as `role="listitem"` inside `ItemGroup` (`role="list"`) with per-file remove labels.
- **[`Sidebar`](/docs/ui/sidebar):** toggles cleanly from the keyboard via `Ctrl+B` / `Cmd+B`.

## Essential patterns in your app

Accessible primitives still rely on correct semantics in application code. Follow these patterns—each comes directly from real accessibility audits.

### 1. Pass `nativeButton={false}` when rendering links inside `Button`

Base UI's [`Button`](/docs/ui/button) defaults to native `<button>` semantics. Whenever you use the `render` prop to render a non-button element such as `<a>`, `<span>`, or a router `<Link>`, add `nativeButton={false}`:

```tsx
import { Button } from '@bonyad/ui/button'

;<Button render={<a href="/orders" />} nativeButton={false}>
  View orders
</Button>
```

Omitting `nativeButton={false}` causes mismatched native button attributes on a link element.

### 2. Wire labels, descriptions, and errors with `Field`

Connect every input—including `DatePicker`, `NumberInput`, `MoneyInput`, `PasswordInput`, and `FileDropzone`—to a [`FieldLabel`](/docs/ui/field) via matching `htmlFor` and `id`. Propagate validation state with `data-invalid` on `Field`, `aria-invalid` on the focusable control, and render error text inside `FieldError` (which renders `role="alert"`):

```tsx
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'

export function PhoneField({ error }: { error?: string }) {
  const invalid = Boolean(error)

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor="phone">Phone number</FieldLabel>
      <Input
        id="phone"
        type="tel"
        dir="ltr"
        aria-invalid={invalid || undefined}
        aria-describedby="phone-hint"
      />
      <FieldDescription id="phone-hint">
        Include the area code, for example 0912 345 6789.
      </FieldDescription>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
```

### 3. Keep one `<main>` landmark and clear headings

- [`SidebarInset`](/docs/ui/sidebar) **is** the page's `<main>` element. Never nest another `<main>` inside `SidebarInset`.
- Give navigation landmarks meaningful names (`<nav aria-label="Main navigation">`) when a page has more than one `<nav>`.
- Render a single `<h1>` per page—including empty, 404, and access-denied views.

### 4. Name every dialog, popover, and icon-only button

- Always include `DialogTitle` inside [`Dialog`](/docs/ui/dialog) and `AlertDialogTitle` inside [`AlertDialog`](/docs/ui/alert-dialog). If a design hides the title visually, apply `className="sr-only"` rather than omitting it.
- Give every [`PopoverContent`](/docs/ui/popover) without an explicit heading an `aria-label` (for example, `<PopoverContent aria-label="Filter options">`).
- Always provide an `aria-label` on icon-only buttons:

```tsx
import { Button } from '@bonyad/ui/button'
import { IconTrash } from '@tabler/icons-react'

;<Button variant="ghost" size="icon-sm" aria-label="Delete item">
  <IconTrash />
</Button>
```

### 5. Mark spinners inside buttons as `aria-hidden`

[`Spinner`](/docs/ui/spinner) renders `role="status"` and a localized `aria-label` (`Loading` / `در حال بارگذاری`) so it works standalone. Inside a button that already has visible text, hide the spinner from assistive technology and set `aria-busy` on the button instead:

```tsx
import { Button } from '@bonyad/ui/button'
import { Spinner } from '@bonyad/ui/spinner'

export function SaveButton({ pending }: { pending: boolean }) {
  return (
    <Button type="submit" disabled={pending} aria-busy={pending || undefined}>
      {pending && <Spinner aria-hidden data-icon="inline-start" />}
      Save changes
    </Button>
  )
}
```

### 6. Use stable labels with `aria-pressed` for toggles

For binary toggle buttons—such as a theme switch, filter toggle, or password reveal—keep **one** stable accessible name and communicate state through `aria-pressed`, rather than mutating the button label on click. [`PasswordInput`](/docs/ui/password-input) follows this exact pattern (`aria-label={toggleLabel}` + `aria-pressed={visible}`).

### 7. Label table selection checkboxes

In selectable tables or lists, give every header and row [`Checkbox`](/docs/ui/checkbox) a descriptive `aria-label`:

```tsx
// Header checkbox
<Checkbox aria-label="Select all rows on this page" />

// Row checkbox (Persian example: "انتخاب ردیف")
<Checkbox aria-label={`Select order ${order.code}`} />
```

## Testing accessibility in your app

Combine two layers of checks to catch regressions before release:

### Component tests (Vitest + Testing Library)

Query elements by their accessible role and name (`getByRole`, `getByLabelText`) and drive interactions with `userEvent.tab()` and `userEvent.keyboard()` instead of clicking internal DOM nodes:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { PasswordInput } from '@bonyad/ui/password-input'

test('PasswordInput toggles visibility from the keyboard', async () => {
  render(<PasswordInput aria-label="Password" toggleLabel="Show password" />)

  const input = screen.getByLabelText('Password')
  const toggle = screen.getByRole('button', { name: 'Show password' })

  expect(input).toHaveProperty('type', 'password')
  expect(toggle).toHaveAttribute('aria-pressed', 'false')

  await userEvent.tab()
  expect(document.activeElement).toBe(input)

  await userEvent.tab()
  expect(document.activeElement).toBe(toggle)

  await userEvent.keyboard('{Enter}')
  expect(input).toHaveProperty('type', 'text')
  expect(toggle).toHaveAttribute('aria-pressed', 'true')
})
```

### Whole-page audits (Playwright + `@axe-core/playwright`)

Run `axe-core` in real Chromium across both light and dark modes, including open dialogs, menus, and popovers—and test keyboard flows (such as RTL calendar arrows) that jsdom cannot simulate:

```ts
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('orders page has no axe violations in light and dark mode', async ({
  page,
}) => {
  await page.goto('/orders')

  for (const dark of [false, true]) {
    await page.evaluate(
      (isDark) => document.documentElement.classList.toggle('dark', isDark),
      dark,
    )
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations).toEqual([])
  }
})
```

## Next steps

- Review the initial `DirectionProvider`, `LocaleProvider`, and `<html lang dir>` setup in [Getting Started](/docs/start).
- Check the full OKLCH color tokens and reduced-motion styles in [Styling & Theming](/docs/styling).
- Learn about `LocaleProvider`, localized UI strings, and locale-aware inputs in [Languages and direction](/docs/persian).
- See accessible form and overlay primitives like [Field](/docs/ui/field), [Dialog](/docs/ui/dialog), and [Popover](/docs/ui/popover).
