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

// anywhere (a button, a row action):
<Button variant="outline" onClick={() => void showModal(CreateOrderDialog)}>ثبت سریع</Button>
```

`FormActions` inside the form moves into the dialog footer by itself; the dialog adds «انصراف».
`showModal(Modal, props)` returns a promise: the value given to `modal.resolve(value)`, or `undefined`
when the modal just closes (Escape, «انصراف», `modal.hide()`).
Type the result on the variable, so the props stay checked (not `showModal<string>(…)`):

```tsx
const reason: string | undefined = await showModal(CancelOrderDialog, { order })
```

## Confirm a destructive action

```tsx
const remove = useMutation(removeOrder())
<ConfirmButton
  variant="ghost"
  size="icon-sm"
  aria-label="حذف"
  title={`حذف سفارش ${order.code}؟`}
  description="این کار برگشت‌پذیر نیست."
  confirmLabel="حذف"
  confirmVariant="destructive"
  onConfirm={() => remove.mutateAsync(order.id)}
>
  <IconTrash />
</ConfirmButton>
```

`onConfirm` may return a promise; the dialog stays open with a spinner until it settles.
From code: `if (await showConfirm({ title, description, confirmVariant: 'destructive' })) …`.
For an approval, `confirmColor="success"` (both take it); a plain confirm needs neither.

## Your own modal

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

- `useState(open)` + `<Dialog open>` for a dialog opened by a button elsewhere: use `showModal`.
- A separate form for the dialog: reuse the page's form component.
- `window.confirm`: use `showConfirm`.
