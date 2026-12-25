import { useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { useLocale } from '@bonyad/ui/locale'
import { IconMinus, IconPlus } from '@tabler/icons-react'

import type { LandingCopy } from '../i18n/types'

type DesignLabels = LandingCopy['playground']['design']

export function DesignExample({ labels }: { labels: DesignLabels }) {
  const { formatNumber } = useLocale()
  const [size, setSize] = useState<'sm' | 'default' | 'lg'>('default')
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">{labels.title}</h3>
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
          {labels.add}
        </Button>
        <Button
          variant="outline"
          size={size}
          disabled={quantity === 0}
          onClick={() => setQuantity(quantity - 1)}
        >
          <IconMinus data-icon="inline-start" />
          {labels.remove}
        </Button>
        <output className="ms-auto text-sm">
          {labels.qty} {formatNumber(quantity)}
        </output>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <span className="me-auto text-sm">{labels.size}</span>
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
