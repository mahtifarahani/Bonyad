import { ConfirmButton, showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { IconEye, IconPencil, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { removeCustomer } from '../../api'
import { customerName, customerText } from '../../messages'
import type { Customer } from '../../types'
import { CustomerDialog } from '../CustomerDialog/CustomerDialog'

/** The row's actions: open the customer, edit it in a dialog, delete it after a confirmation. */
export function CustomerRowActions({ customer }: { customer: Customer }) {
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const name = customerName(customer, locale)
  const remove = useMutation(removeCustomer())
  return (
    <div className="flex justify-end gap-1">
      <Link
        to="/customers/$id"
        params={{ id: customer.id }}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        aria-label={t.viewName(name)}
      >
        <IconEye />
      </Link>
      {can('customers.write') && (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t.editName(name)}
            onClick={() => void showModal(CustomerDialog, { customer })}
          >
            <IconPencil />
          </Button>
          <ConfirmButton
            variant="ghost"
            size="icon-sm"
            aria-label={t.deleteName(name)}
            title={t.delete}
            description={t.deleteDescription(name)}
            confirmLabel={t.delete}
            confirmVariant="destructive"
            onConfirm={() => remove.mutateAsync(customer.id)}
          >
            <IconTrash />
          </ConfirmButton>
        </>
      )}
    </div>
  )
}
