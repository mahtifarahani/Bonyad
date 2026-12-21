import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { OrderForm } from '../OrderForm/OrderForm'

/** The same OrderForm the pages use, in a dialog. Open it with `showModal(CreateOrderDialog)`. */
export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="ثبت سریع سفارش" className="sm:max-w-2xl">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
