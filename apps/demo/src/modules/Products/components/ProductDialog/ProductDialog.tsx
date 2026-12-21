import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { productMessages } from '../../messages'
import type { Product } from '../../types'
import { ProductForm } from '../ProductForm/ProductForm'

export const ProductDialog = createModal(
  ({ product }: { product?: Product }) => {
    const modal = useModal()
    const { locale } = useDemoLocale()
    const t = productMessages[locale]

    return (
      <FormDialog title={product ? t.edit : t.add} className="sm:max-w-2xl">
        <ProductForm product={product} onSuccess={() => void modal.hide()} />
      </FormDialog>
    )
  },
)
