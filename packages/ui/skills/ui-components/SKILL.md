---
name: ui-components
description: >-
  Choose and use @bonyad/ui components: shadcn/ui composition with Bonyad import paths, variants
  through tailwind-variants, Tabler icons, Field for labelled inputs, and Bonyad's additions
  (LocaleProvider, DatePicker, DateRangePicker, NumberInput, NumberStepper, MoneyInput, PasswordInput,
  FileDropzone, JalaliCalendar, BottomNavigation). Use when building any screen with @bonyad/ui.
metadata:
  type: core
  library: '@bonyad/ui'
  library_version: '1.x'
requires:
  - ui-setup
sources:
  - bonyad:packages/ui/README.md
  - bonyad:packages/ui/src/components
---

# Using @bonyad/ui components

## Find a component

- Files: `node_modules/@bonyad/ui/dist/llms.txt` (index) and `dist/docs/<name>.md` (exports, variants, parts, example).
- MCP: `ui_find_component({ needs: [...] })`, then `ui_get_component({ names: [...] })`.

## Compose (UI SDK, not Radix or Base UI)

```tsx
import { Button } from '@bonyad/ui/button'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { IconPlus } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'
```

- Use `render`, never `asChild` or `nativeButton`: `<DialogTrigger render={<Button variant="outline" />}>ویرایش</DialogTrigger>`.
- Icons inside buttons take `data-icon`: `<Button><IconPlus data-icon="inline-start" />سفارش جدید</Button>`.
- **`Select` needs `items` on the root** so `SelectValue` renders labels instead of raw values:

```tsx
const items = [{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }]
<Select items={items} value={status} onValueChange={setStatus}>
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>{items.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectContent>
</Select>
```

- **Accessible names & focus:** give every icon button or repeated action a distinct name (`aria-label="Change status"`, `"Change assignee"` — never three `"Change"` buttons). If a dialog action disables or removes its opener, move focus to a remaining element (heading, tab, next control) so focus doesn't fall to `body`.

## Labelled inputs

```tsx
<Field data-invalid={invalid}>
  <FieldLabel htmlFor="phone">موبایل</FieldLabel>
  <Input id="phone" dir="ltr" aria-invalid={invalid} />
  <FieldError>شماره موبایل معتبر نیست.</FieldError>
</Field>
```

In a Ravand form, use `field.<Name>` from `@bonyad/ravand/form` instead.

## Bonyad additions

| Need                       | Import                                                                | Value                                          |
| -------------------------- | --------------------------------------------------------------------- | ---------------------------------------------- |
| language, digits, currency | `LocaleProvider`, `useLocale` (`@bonyad/ui/locale`)                   | Provider / hook                                |
| date / date range          | `DatePicker` (`date-picker`), `DateRangePicker` (`date-range-picker`) | ISO `"yyyy-MM-dd"` / `{ from, to? }` or `null` |
| inline Jalali calendar     | `JalaliCalendar` (`@bonyad/ui/jalali-calendar`)                       | `Date`                                         |
| typed date / time          | `DateInput` (`date-input`), `TimeInput` (`time-input`)                | ISO date / `"HH:mm"` or `null`                 |
| number / stepper / money   | `NumberInput`, `NumberStepper`, `MoneyInput`                          | `number \| null`                               |
| password / files           | `PasswordInput` (`onChange`), `FileDropzone`                          | `string` / `File[]`                            |
| free text + suggestions    | `Autocomplete` (`@bonyad/ui/autocomplete`; fixed choices: `Combobox`) | `string`                                       |
| chips / `@` mentions       | `TokenInput` (`token-input`), `TriggerMenu` (`trigger-menu`)          | `string[]` / `string`                          |
| color / cropper            | `ColorPicker` (`color-picker`), `ImageCropper` + `cropImage`          | hex `string` / `ImageCrop`                     |
| overflow tooltip           | `Truncate` (`@bonyad/ui/truncate`)                                    | text                                           |
| mobile nav / toolbar       | `BottomNavigation` (`bottom-navigation`), `Toolbar` (`toolbar`)       | Composable (`render`)                          |
| guided page tour           | `Tour` (`@bonyad/ui/tour`)                                            | `steps`, `open` / `onOpenChange`               |
| tree / open list / trace   | `Tree`, `Listbox`, `Waterfall`                                        | `string` / `string[]` / span                   |

Additions take `value`/`onValueChange` (except `PasswordInput`: `onChange`), forward `id`/`aria-invalid`/`disabled` to the focusable control, and follow `LocaleProvider` automatically. Pass `allowNegative` on `NumberInput`/`MoneyInput` for signed values, and use `sonner`'s semantic `toast.success`/`info`/`warning`/`error` (`@bonyad/ui/sonner`) for status toasts. Format with `useLocale()` or `@bonyad/ui/lib/locale` (`@bonyad/ui/lib/persian` for `numberToWords`, `parseJalaliDate`). Compare search text with `normalizeSearchText` (`@bonyad/ui/lib/locale`). In Persian text, format every digit: `${formatNumber(65)} متری`, `formatDigits('13:30')`.

## Status colours

`variant` is the shape (`default`, `secondary`, `outline`, `ghost`, `link`), `color` is the meaning (`success`, `warning`, `info`, `destructive`, `secondary`):

```tsx
const STATUS_COLORS = { pending: 'warning', paid: 'success', shipped: 'info', cancelled: 'destructive' } as const
<Badge variant="secondary" color={STATUS_COLORS[order.status]}>{STATUS_LABELS[order.status]}</Badge>
```

## Don't

- Hex/palette classes (`bg-[#…]`, `text-green-600`) → use tokens (`bg-primary`, `text-muted-foreground`).
- Physical directions (`ml-`/`left-`/`text-left`) → use logical (`ms-`/`start-`/`text-start`).
- `dir` on portals/components, `useIsMobile` + `Drawer` swaps, or `cva`/`clsx`/`@/lib/utils`.
