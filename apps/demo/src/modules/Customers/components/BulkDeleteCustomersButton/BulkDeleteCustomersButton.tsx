import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useRavandStrings } from '@bonyad/ravand/app'
import { IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { removeCustomers } from '../../api'
import { customerName, customerText } from '../../messages'
import type { Customer } from '../../types'

/** Deletes the selected customers after a confirmation; `onDone` clears the selection. */
export function BulkDeleteCustomersButton({
  customers,
  onDone,
}: {
  customers: Customer[]
  onDone: () => void
}) {
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const strings = useRavandStrings()
  const remove = useMutation(removeCustomers())
  return (
    <ConfirmButton
      variant="destructive"
      size="sm"
      title={t.bulkDeleteTitle}
      description={t.bulkDescription(strings.formatNumber(customers.length))}
      details={
        <p className="text-sm text-muted-foreground">
          {customers
            .map((customer) => customerName(customer, locale))
            .join(locale === 'fa' ? '، ' : ', ')}
        </p>
      }
      confirmLabel={t.deleteAll}
      confirmVariant="destructive"
      onConfirm={async () => {
        await remove.mutateAsync(customers.map((customer) => customer.id))
        onDone()
      }}
    >
      <IconTrash data-icon="inline-start" />
      {t.delete}
    </ConfirmButton>
  )
}
