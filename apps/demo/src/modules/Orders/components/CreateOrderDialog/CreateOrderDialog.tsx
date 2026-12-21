import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { useOrdersMessages } from '../../messages'
import { OrderForm } from '../OrderForm/OrderForm'

/** The same OrderForm the pages use, in a dialog. Open it with `showModal(CreateOrderDialog)`. */
export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  const { t } = useOrdersMessages()
  return (
    <FormDialog title={t.form.quickCreateTitle} className="sm:max-w-2xl">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
