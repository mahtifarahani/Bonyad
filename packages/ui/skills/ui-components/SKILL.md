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

## Find the component

- `node_modules/@bonyad/ui/dist/llms.txt` lists every component by category, with a one-line purpose;
  `dist/docs/<name>.md` has its exports, variants, parts and an example.
- With the MCP server: `ui_find_component({ need: "searchable dropdown" })`, then
  `ui_get_component({ name: "combobox" })`.
- shadcn's docs apply (`https://ui.shadcn.com/docs/components/<name>`). Change the import. A part's own
  props and state are UI SDK's: `https://ui-sdk.dev/docs/react/components/<name>`.

## Imports

```tsx
import { Button } from '@bonyad/ui/button'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { IconPlus } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'
```

## Compose like shadcn

Compose with the `render` prop (UI SDK), not Radix's `asChild`:

```tsx
<DialogTrigger render={<Button variant="outline" />}>ویرایش</DialogTrigger>
```

Icons inside buttons get `data-icon`:

```tsx
<Button>
  <IconPlus data-icon="inline-start" />
  سفارش جدید
</Button>
```

An icon-only button needs an accessible name: `<Button size="icon" aria-label="حذف">`.

## Labelled inputs

```tsx
<Field data-invalid={invalid}>
  <FieldLabel htmlFor="phone">موبایل</FieldLabel>
  <Input id="phone" dir="ltr" aria-invalid={invalid} />
  <FieldError>شماره موبایل معتبر نیست.</FieldError>
</Field>
```

In a Ravand form, use `field.Input` etc. from `@bonyad/ravand/form` instead (they render the Field).

## Bonyad additions

| Need                           | Use                                                                           | Value                        |
| ------------------------------ | ----------------------------------------------------------------------------- | ---------------------------- |
| app language, digits, currency | `LocaleProvider` / `useLocale` from `@bonyad/ui/locale`                       | Provider / hook              |
| a date (locale-aware calendar) | `DatePicker` from `@bonyad/ui/date-picker`                                    | ISO `"yyyy-MM-dd"` or `null` |
| a date range                   | `DateRangePicker` from `@bonyad/ui/date-range-picker`                         | `{ from, to? }` or `null`    |
| a Jalali calendar on the page  | `JalaliCalendar` from `@bonyad/ui/jalali-calendar`                            | `Date` (DayPicker)           |
| a date typed by hand           | `DateInput` from `@bonyad/ui/date-input` (a birthday; else `DatePicker`)      | ISO `"yyyy-MM-dd"` or `null` |
| a time                         | `TimeInput` from `@bonyad/ui/time-input`                                      | `"HH:mm"` or `null`          |
| a number (locale digits)       | `NumberInput` from `@bonyad/ui/number-input`                                  | `number` or `null`           |
| a quantity (`-` / value / `+`) | `NumberStepper` from `@bonyad/ui/number-stepper`                              | `number` or `null`           |
| an amount of money             | `MoneyInput` from `@bonyad/ui/money-input` (currency symbol, «تومان» in `fa`) | `number` or `null`           |
| a password                     | `PasswordInput` from `@bonyad/ui/password-input`                              | `string`                     |
| any text, with suggestions     | `Autocomplete` from `@bonyad/ui/autocomplete` (one of a list: `Combobox`)     | `string`                     |
| tags, emails, codes as chips   | `TokenInput` from `@bonyad/ui/token-input`                                    | `string[]`                   |
| `@` mentions, `/` commands     | `TriggerMenu` + `TriggerMenuInput` from `@bonyad/ui/trigger-menu`             | the textarea's `string`      |
| files                          | `FileDropzone` from `@bonyad/ui/file-dropzone`                                | `File[]`                     |
| a color                        | `ColorPicker` from `@bonyad/ui/color-picker`                                  | hex `string`                 |
| cutting a photo or avatar      | `ImageCropper` + `cropImage` from `@bonyad/ui/image-cropper`                  | `ImageCrop`, then a `File`   |
| mobile bottom bar              | `BottomNavigation` from `@bonyad/ui/bottom-navigation`                        | Composable (`render` prop)   |
| nested items, permissions      | `Tree` from `@bonyad/ui/tree`                                                 | `string`, or `string[]`      |
| an always-open list            | `Listbox` from `@bonyad/ui/listbox`                                           | `string`, or `string[]`      |
| a bar of controls              | `Toolbar` from `@bonyad/ui/toolbar` (`ToolbarButton render={…}`)              | Composable (`render` prop)   |
| a request trace                | `Waterfall` from `@bonyad/ui/waterfall`                                       | the selected span            |

They take `value` / `onValueChange` (PasswordInput: `value` / `onChange`) and pass `id`,
`aria-invalid` and `disabled` to the focusable element. `NumberInput`, `NumberStepper`, and
`MoneyInput` are `spinbutton`s (raqam): `min`, `max` and `step` work with the arrow keys and clamp
on blur, and digits follow `LocaleProvider` automatically (no need to pass `locale` on each input).

Format values with `useLocale()` (`formatNumber`, `formatMoney`, `formatDate`, `formatRelative`,
`formatDigits`) or `createFormatters` from `@bonyad/ui/lib/locale`. For Persian-only helpers
(`numberToWords`, `parseJalaliDate`), use `@bonyad/ui/lib/persian`. In a Persian UI no Latin digit
goes inside Persian text, also in labels and options: `${formatNumber(65)} متری`,
`formatDigits('13:30')`.

## Status

`variant` is the shape (`default` solid, `secondary` soft, `outline`, `ghost`, `link`), `color` the
meaning; `Button`, `Badge` and `Alert` take both. Map a status to a colour: `success` done or approved,
`warning` needs attention, `info` in progress, `destructive` failed, `secondary` no meaning:

```tsx
const STATUS_COLORS = { pending: 'warning', paid: 'success', shipped: 'info', cancelled: 'destructive' } as const
<Badge variant="secondary" color={STATUS_COLORS[order.status]}>{STATUS_LABELS[order.status]}</Badge>
```

## Don't

- Hex colours, `bg-[#…]`, `text-green-600`: use tokens (`bg-primary`, `text-muted-foreground`).
- `ml-`/`mr-`/`left-`/`right-`/`text-left`: use `ms-`/`me-`/`start-`/`end-`/`text-start`.
- `dir` on portals or components: the provider handles direction.
- cva / clsx / `@/lib/utils`.
