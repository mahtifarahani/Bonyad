import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { RowAction } from '@bonyad/ravand/table'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { removeDiscount } from '../../api'
import { getDiscountsMessages } from '../../messages'
import type { Discount } from '../../types'

export function DiscountRowActions({ discount }: { discount: Discount }) {
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).columns
  const can = useCan()
  const remove = useMutation(removeDiscount())

  if (!can('discounts.write')) return null

  return (
    <>
      <RowAction
        label={t.edit(discount.code)}
        render={<Link to="/discounts/$id/edit" params={{ id: discount.id }} />}
      >
        <IconPencil />
      </RowAction>
      <ConfirmButton
        variant="ghost"
        size="icon-sm"
        color="destructive"
        tooltip={t.deleteCode(discount.code)}
        title={t.deleteTitle}
        description={t.deleteDesc(discount.code)}
        confirmLabel={t.delete}
        confirmVariant="destructive"
        onConfirm={() => remove.mutateAsync(discount.id)}
      >
        <IconTrash />
      </ConfirmButton>
    </>
  )
}
