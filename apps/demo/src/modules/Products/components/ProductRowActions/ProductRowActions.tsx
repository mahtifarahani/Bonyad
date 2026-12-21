import { ConfirmButton, showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { removeProduct } from '../../api'
import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductDialog } from '../ProductDialog/ProductDialog'

export function ProductRowActions({ product }: { product: Product }) {
  useDemoRole()
  const can = useCan()
  const { locale } = useDemoLocale()
  const t = productMessages[locale]
  const remove = useMutation(removeProduct())

  if (!can('products.write')) return null
  return (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`${t.edit} ${product.sku}`}
        onClick={() => void showModal(ProductDialog, { product })}
      >
        <IconPencil />
      </Button>
      <ConfirmButton
        variant="ghost"
        size="icon-sm"
        aria-label={`${t.remove} ${product.sku}`}
        title={t.remove}
        description={t.confirmRemove(product.sku)}
        confirmLabel={t.confirm}
        confirmVariant="destructive"
        onConfirm={() => remove.mutateAsync(product.id)}
      >
        <IconTrash />
      </ConfirmButton>
    </div>
  )
}
