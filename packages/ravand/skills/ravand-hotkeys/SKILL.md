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

`RavandProvider` mounts `HotkeysProvider` and the `?` dialog. Add app shortcuts with TanStack's `useHotkey` — **never** a raw `keydown` listener:

```tsx
import { useHotkey } from '@tanstack/react-hotkeys'
useHotkey('Mod+E', exportOrders, { meta: { name: 'خروجی اکسل' } }) // appears in ? and CommandPalette
```

## Shared keys (`ravandHotkeys` from `@bonyad/ravand/app`)

- Built in: `Mod+K` palette · `?` shortcuts · `Mod+B` sidebar · `Mod+S` / `Mod+Enter` submit `Form` · `/` search · `J`/`K`/`X`/`Enter`/`Escape` table rows.
- `create` (`C`): the "new" button of every list (table, cards, tree, calendar) is `CreateButton` from `@bonyad/ravand/layouts`, in `PageLayout`'s `actions`. It brings the plus icon, the key, its label and the permission:

```tsx
<CreateButton render={<Link to="/orders/new" />} permission="orders.write">سفارش جدید</CreateButton>
<CreateButton onClick={() => void showModal(CreateOrderDialog)}>سفارش جدید</CreateButton>
```

One per page: a second action beside it is a plain `Button`.

## Route shortcuts

Set `staticData.hotkey` on every menu entry (`['G', 'O']`) and tab (`['G', '1']`, `['G', '2']`…). `MainLayout` registers them via `useRouteHotkeys` (tab keys active only while their parent route is open).

## Next / previous record

Call `useRememberList('orders', search)` on the list page, `useRecordPager` + `<RecordPager>` (`@bonyad/ravand/layouts`) on the detail page (`ArrowRight` next, `ArrowLeft` previous), and `clearRememberedLists()` on sign-out. `useRememberList` also makes the breadcrumb's link to the list keep its filters. In RTL, `RecordPager` mirrors its arrows and swaps `ArrowLeft`/`ArrowRight` so keys match the visual direction:

```tsx
useRememberList('orders', search)

const pager = useRecordPager({
  list: 'orders',
  query: ordersQuery,
  isCurrent: (o) => o.id === id,
  onOpen: (o) =>
    void navigate({ to: '/orders/$id', params: { id: o.id }, replace: true }),
})
return (
  <TabLayout
    title={order.code}
    pager={<RecordPager {...pager} record="سفارش" />}
  />
)
```

Pass `pageParam`/`pageSizeParam`/`getItems`/`getTotal` for custom API shapes (`per_page`, `meta.total`).

## Palette & overlay scopes

- `CommandPalette` (in `MainLayout` `toolbar`) lists menu items, named shortcuts, and theme; wrap custom commands in `run(...)` so the palette closes first.
- `createModal` and `ConfirmButton` suspend page shortcuts automatically; wrap custom `Dialog`/`Sheet` content in `ModalHotkeysScope` (`@bonyad/ravand/dialog`). Single-character page shortcuts take `enabled: outsideOverlay` (`@bonyad/ravand/app`); the `?` dialog lets users turn them off (WCAG 2.1.4), saved with `RavandProvider`'s `hotkeys={{ suspendCharacterKeys, onSuspendCharacterKeysChange }}`. On another button show the keycaps with `<HotkeyKbd>` and put `aria-keyshortcuts` on the button.
