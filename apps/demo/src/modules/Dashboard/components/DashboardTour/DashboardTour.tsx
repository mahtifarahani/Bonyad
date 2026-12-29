import { Button } from '@bonyad/ui/button'
import { Tour } from '@bonyad/ui/tour'
import { IconHelpCircle } from '@tabler/icons-react'
import { useState } from 'react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'

/**
 * The page's guided tour, behind a help button. Each step finds its part of the page by `data-tour`;
 * one the person has no permission for (the quick order) is left out.
 */
export function DashboardTour({ disabled }: { disabled?: boolean }) {
  const { locale, isRtl } = useDemoLocale()
  const { tour } = useDashboardCopy(locale)
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        aria-label={tour.start}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <IconHelpCircle aria-hidden="true" />
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          tour.welcome,
          { target: '[data-tour="waiting"]', ...tour.waiting },
          { target: '[data-tour="range"]', ...tour.range },
          { target: '[data-tour="quick-order"]', ...tour.quickOrder },
          {
            target: '[data-tour="low-stock"]',
            // Taller than most windows, at the end of the line: the card goes beside it.
            side: isRtl ? 'right' : 'left',
            align: 'start',
            ...tour.lowStock,
          },
        ]}
      />
    </>
  )
}
