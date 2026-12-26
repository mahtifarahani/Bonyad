import { useDemoLocale } from '@/modules/Panel/i18n'
import { Meter } from '@bonyad/ui/meter'

import { productMessages } from '../../messages'
import type { Product } from '../../types'

interface StockMeterProps {
  product: Pick<Product, 'stock' | 'lowStockThreshold'>
  /** A full bar. */
  max?: number
  'aria-label'?: string
  className?: string
}

/** How much is left: calm until the stock reaches its alert threshold, then a warning. */
export function StockMeter({
  product: { stock, lowStockThreshold },
  max = 50,
  ...props
}: StockMeterProps) {
  const { locale } = useDemoLocale()
  const full = Math.max(max, stock)
  return (
    <Meter
      aria-label={productMessages[locale].stock}
      value={stock}
      max={full}
      low={1}
      high={lowStockThreshold + 1}
      optimum={full}
      // Green on every healthy row would hide the few that need an order.
      color={stock > lowStockThreshold ? 'primary' : undefined}
      format={{ style: 'decimal' }}
      {...props}
    />
  )
}
