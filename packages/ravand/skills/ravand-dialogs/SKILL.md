---
name: ravand-dialogs
description: >-
  Ravand dialogs: modals opened from code with createModal + showModal/useModal, FormDialog
  (Dialog on desktop, Drawer on mobile) around a form component, showConfirm and ConfirmButton for
  destructive actions, and modalDialogProps for your own shadcn Dialog/Sheet. Use for quick-create
  dialogs, confirmations, and row or bulk actions.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - ravand-form
sources:
  - bonyad:apps/demo/src/modules/Orders/components/CreateOrderDialog
  - bonyad:apps/demo/src/modules/Orders/components/OrderRowActions
  - bonyad:apps/demo/src/modules/Orders/components/BulkDeleteButton
---

# Dialogs

## A form in a dialog

```tsx
export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="ثبت سریع سفارش" className="sm:max-w-2xl">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})

// a list's "new" button (@bonyad/ravand/layouts); anywhere else a plain Button:
<CreateButton onClick={() => void showModal(CreateOrderDialog)}>سفارش جدید</CreateButton>
```

- **Always wrap submit buttons in `<FormActions>`** inside the form (never a bare `<form.SubmitButton />` or `<div>`): `FormActions` portals into `FormDialog`'s footer beside Cancel; without it, Save and Cancel stack vertically. Omit your own Cancel button (`FormDialog` renders it).
- `showModal(Modal, props)` resolves to `modal.resolve(value)` or `undefined` on close. **Type the result on the variable, never `showModal<boolean>(…)`** (a single type argument sets `P` to `object` and breaks prop checking):

```tsx
const reason: string | undefined = await showModal(CancelOrderDialog, { order })
```

- **Focus when opener disappears/disables:** if confirming or saving disables or removes the button that opened the dialog (e.g. closing a ticket, deleting a row), explicitly focus a remaining target (heading, tab, next control) after closing so focus doesn't fall to `document.body`.

## Confirm a destructive action

```tsx
const remove = useMutation(removeOrder())
<ConfirmButton
  variant="ghost" size="icon-sm" tooltip="حذف"
  title={`حذف سفارش ${order.code}؟`}
  description="این کار برگشت‌پذیر نیست."
  confirmLabel="حذف" confirmVariant="destructive"
  onConfirm={() => remove.mutateAsync(order.id)}
>
  <IconTrash />
</ConfirmButton>
```

`onConfirm` keeps the dialog pending while its promise settles. Imperative: `if (await showConfirm({ title, description, confirmVariant: 'destructive' })) …`. Approvals take `confirmColor="success"`.

## Custom modal

```tsx
export const DetailsSheet = createModal(({ id }: { id: string }) => {
  const modal = useModal()
  return (
    <Sheet {...modalDialogProps(modal)}>
      <SheetContent>…</SheetContent>
    </Sheet>
  )
})
```

## Mistakes

- `useState(open)` + `<Dialog open>` for button-opened modals → use `createModal` + `showModal`.
- Lone `form.SubmitButton` in a `<div>` inside `FormDialog` → wrap in `<FormActions>`.
- `showModal<boolean>(MyDialog, { id })` → type the variable instead.
- `window.confirm` → use `showConfirm`.
