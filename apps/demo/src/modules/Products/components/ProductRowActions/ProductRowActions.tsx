import { ConfirmButton, showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { RowAction } from '@bonyad/ravand/table'
import { IconEye, IconPencil, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { removeProduct } from '../../api'
import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductDialog } from '../ProductDialog/ProductDialog'

export function ProductRowActions({
  product,
  onQuickLook,
}: {
  product: Product
  onQuickLook: (id: string) => void
}) {
  useDemoRole()
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = productMessages[locale]
  const remove = useMutation(removeProduct())
  const productName = locale === 'en' ? product.nameEn : product.name

  return (
    <>
      <RowAction
        label={t.quickLookItem(productName)}
        onClick={() => onQuickLook(product.id)}
      >
        <IconEye />
      </RowAction>
      {can('products.write') && (
        <>
          <RowAction
            label={`${t.edit} ${product.sku}`}
            onClick={() => void showModal(ProductDialog, { product })}
          >
            <IconPencil />
          </RowAction>
          <ConfirmButton
            variant="ghost"
            size="icon-sm"
            color="destructive"
            tooltip={`${t.remove} ${product.sku}`}
            title={t.remove}
            description={t.confirmRemove(product.sku)}
            confirmLabel={t.confirm}
            confirmVariant="destructive"
            onConfirm={() => remove.mutateAsync(product.id)}
          >
            <IconTrash />
          </ConfirmButton>
        </>
      )}
    </>
  )
}
