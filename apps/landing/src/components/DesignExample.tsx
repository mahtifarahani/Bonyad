import { useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { IconMinus, IconPlus } from '@tabler/icons-react'

export function DesignExample({ locale }: { locale: 'fa' | 'en' }) {
  const [size, setSize] = useState<'sm' | 'default' | 'lg'>('default')
  const [quantity, setQuantity] = useState(1)
  const fa = locale === 'fa'

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">
        {fa ? 'دکمه‌های مشترک پنل' : 'One button across the panel'}
      </h3>
      <div
        dir="ltr"
        className="grid grid-cols-2 gap-2 font-mono text-xs @xs:grid-cols-4"
      >
        <div>
          <div className="mb-2 h-12 rounded-sm bg-primary" />
          primary
        </div>
        <div>
          <div className="mb-2 h-12 rounded-sm bg-secondary" />
          secondary
        </div>
        <div>
          <div className="mb-2 h-12 rounded-sm border bg-card" />
          card
        </div>
        <div>
          <div className="mb-2 h-12 rounded-sm bg-foreground" />
          foreground
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-y py-5">
        <Button size={size} onClick={() => setQuantity(quantity + 1)}>
          <IconPlus data-icon="inline-start" />
          {fa ? 'افزودن' : 'Add'}
        </Button>
        <Button
          variant="outline"
          size={size}
          disabled={quantity === 0}
          onClick={() => setQuantity(quantity - 1)}
        >
          <IconMinus data-icon="inline-start" />
          {fa ? 'کاهش' : 'Remove'}
        </Button>
        <output className="ms-auto text-sm">
          {fa ? 'تعداد' : 'Qty'} {quantity.toLocaleString(locale)}
        </output>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <span className="me-auto text-sm">{fa ? 'اندازه' : 'Size'}</span>
        {(['sm', 'default', 'lg'] as const).map((option) => (
          <Button
            key={option}
            size="sm"
            variant={size === option ? 'secondary' : 'ghost'}
            aria-pressed={size === option}
            onClick={() => setSize(option)}
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  )
}
