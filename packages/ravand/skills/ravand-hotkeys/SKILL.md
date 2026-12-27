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
  - bonyad:apps/demo/src/modules/Orders/Page.tsx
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
- `create` (`C`): every list page's "new" button, whether the list is a table, cards, a tree or a
  calendar. Use `CreateButton` from `@bonyad/ravand/layouts` in `PageLayout`'s `actions`; it brings the
  plus icon, the key, its label and the permission:

```tsx
<CreateButton render={<Link to="/orders/new" />} permission="orders.write">سفارش جدید</CreateButton>
<CreateButton onClick={() => void showModal(CreateOrderDialog)}>سفارش جدید</CreateButton>
```

One per page: a second action beside it is a plain `Button`.

## Route shortcuts

```tsx
staticData: { title: 'سفارش‌ها', menu: { order: 2 }, hotkey: ['G', 'O'] }
```

`MainLayout` registers them (`useRouteHotkeys`) for routes the user may open. A route with path
params (a tab) only while its parent page is open, so tabs of different pages can share `G 1`.

Give every menu entry one (`G` then a letter) and every tab `['G', '1']`, `['G', '2']`…; people expect
them, and `?` lists them.

## Next and previous record

A record's page pages through the list it was opened from: `ArrowRight` is the row below, `ArrowLeft`
the row above (in RTL too), in the list's own sort, filters and pages. Use `useRememberList` on the
list page and `useRecordPager` + `RecordPager` from `@bonyad/ravand/layouts` on the detail page, and
call `clearRememberedLists()` on sign-out.

```tsx
// modules/Orders/Page.tsx: remember the search in sessionStorage.
useRememberList('orders', search)

// modules/Orders/modules/Detail/Page.tsx: reuses the list's cached query and crosses page boundaries.
const pager = useRecordPager({
  list: 'orders',
  query: ordersQuery,
  isCurrent: (order) => order.id === id,
  onOpen: (order) =>
    void navigate({
      to: '/orders/$id',
      params: { id: order.id },
      replace: true,
    }),
})
return (
  <TabLayout
    title={order.code}
    pager={<RecordPager {...pager} record="سفارش" />}
  />
)
```

- `replace: true`, so Back returns to the list and not through every record.
- Pass `pageParam` / `pageSizeParam` / `getItems` / `getTotal` if your API uses custom names (e.g. `per_page`, `meta.total`).
- `RecordPager` hides itself when the record isn't in the list, and TanStack ignores arrows in text fields.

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
