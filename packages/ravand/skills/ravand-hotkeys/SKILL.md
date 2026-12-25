---
name: ravand-hotkeys
description: >-
  Ravand keyboard shortcuts on TanStack Hotkeys: the keys every panel shares (ravandHotkeys), route
  shortcuts in staticData.hotkey, CommandPalette (Mod+K), the ? shortcuts dialog, Form's Mod+S,
  the list's / J K X Enter Escape, HotkeyKbd labels, and dialogs that own the keyboard. Use when
  adding a shortcut, a "new" key, a command, or a keydown listener.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - ravand-setup
  - '@tanstack/react-hotkeys#react-hotkeys'
sources:
  - bonyad:packages/ravand/src/app/hotkeys.ts
  - bonyad:apps/demo/src/modules/Orders/ListPage.tsx
  - bonyad:apps/demo/src/modules/Panel/components/CommandPalette
---

# Keyboard shortcuts

`RavandProvider` mounts TanStack Hotkeys' `HotkeysProvider` and the `?` shortcuts dialog. Ravand's
parts register their keys themselves; the app adds its own with TanStack's `useHotkey`.

## Never a raw listener

```tsx
// ✗ window.addEventListener('keydown', …), onKeyDown on document
// ✓
import { useHotkey } from '@tanstack/react-hotkeys'

useHotkey('Mod+E', exportOrders, { meta: { name: 'خروجی اکسل' } })
```

`meta.name` puts the shortcut in the `?` dialog and in `CommandPalette` (which can run it).
`meta.group` groups it there.

## The shared keys (`ravandHotkeys` from `@bonyad/ravand/app`)

- `Mod+K` palette · `?` shortcuts · `Mod+B` sidebar (`MainLayout`).
- `Mod+S` / `Mod+Enter`: `Form` submits while focus is inside it (page or `FormDialog`).
- `/` search box (`DataTableToolbar`); `J` / `K` rows, `X` select, `Enter` open the row's first link
  (`DataTable`, table layout); `Escape` clears the selection (`DataTableSelectionBar`).
- `create` (`C`): the list page's "new" action. Reuse it:

```tsx
const create = () => void showModal(CreateOrderDialog)
useHotkey(ravandHotkeys.create, create, {
  enabled: can('orders.write'),
  meta: { name: 'ثبت سریع سفارش' },
})
<Button variant="outline" onClick={create} aria-keyshortcuts="C">
  ثبت سریع سفارش <HotkeyKbd hotkey={ravandHotkeys.create} aria-hidden />
</Button>
```

## Route shortcuts

```tsx
staticData: { title: 'سفارش‌ها', menu: { order: 2 }, hotkey: ['G', 'O'] }
```

`MainLayout` registers them (`useRouteHotkeys`) for routes the user may open. A route with path
params (a tab) only while its parent page is open, so tabs of different pages can share `G 1`.

## Palette commands

`CommandPalette` (in `MainLayout`'s `toolbar`) lists the menu, the page's named shortcuts and the
theme. Commands with no key go in its children; run them through `run` so the palette closes first:

```tsx
<CommandPalette>
  {(run) => (
    <CommandGroup heading="پنل">
      <CommandItem onSelect={() => run(toggleLocale)}>تغییر زبان</CommandItem>
    </CommandGroup>
  )}
</CommandPalette>
```

## Dialogs and single keys

- `createModal`, `ConfirmButton`, the palette and `?` own the keyboard: the page's keys pause. Wrap
  your own `Dialog`/`Sheet` content in `ModalHotkeysScope` from `@bonyad/ravand/dialog`.
- Single-character page keys take `enabled: outsideOverlay` (from `@bonyad/ravand/app`) and stay out
  of text fields (TanStack's default). The `?` dialog lets users turn them off (WCAG 2.1.4); save
  the choice with `RavandProvider`'s `hotkeys={{ suspendCharacterKeys, onSuspendCharacterKeysChange }}`.
- Show keys with `HotkeyKbd` (left to right, platform symbols); name them on the control with
  `aria-keyshortcuts`.
