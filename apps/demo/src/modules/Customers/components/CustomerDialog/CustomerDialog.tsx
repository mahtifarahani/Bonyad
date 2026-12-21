import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customerText } from '../../messages'
import type { Customer } from '../../types'
import { CustomerForm } from '../CustomerForm/CustomerForm'

/**
 * The same CustomerForm the pages could use, in a dialog: creates a customer, or edits `customer`.
 * Open it with `showModal(CustomerDialog)` or `showModal(CustomerDialog, { customer })`.
 */
export const CustomerDialog = createModal(
  ({ customer }: { customer?: Customer }) => {
    const modal = useModal()
    const { locale } = useDemoLocale()
    const t = customerText(locale)
    return (
      <FormDialog
        title={customer ? t.editTitle : t.createTitle}
        className="sm:max-w-2xl"
      >
        <CustomerForm customer={customer} onSuccess={() => void modal.hide()} />
      </FormDialog>
    )
  },
)
