import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallRow,
  WaterfallRowHeader,
} from '@bonyad/ui/waterfall'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { getLogsMessages } from '../../messages'
import type { TraceSpan } from '../../types'

const flatten = (spans: TraceSpan[]): TraceSpan[] =>
  spans.flatMap((span) => [span, ...flatten(span.children ?? [])])

/** Where the time of a request went, step by step. The step that failed is red and says so. */
export function RequestTrace({ trace }: { trace: TraceSpan[] }) {
  const { locale } = useDemoLocale()
  const { formatNumber } = useRavandStrings()
  const t = getLogsMessages(locale).sheet
  const spans = flatten(trace)
  const failed = spans.find((span) => span.failed)

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{t.trace}</h3>
      <Waterfall
        aria-label={t.trace}
        // The sheet is narrow: half of it for the names, or they are cut to a few letters.
        className="grid-cols-2"
        items={trace}
        defaultExpanded={spans.map((span) => span.value)}
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>{t.step}</WaterfallColumnHeader>
          <WaterfallColumnHeader>
            <span className="sr-only">{t.duration}</span>
            <WaterfallAxis maxTicks={4} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {spans.map((span) => (
          <WaterfallRow key={span.value} value={span.value}>
            <WaterfallRowHeader>{span.label}</WaterfallRowHeader>
            <WaterfallBar
              className={span.failed ? 'before:bg-destructive' : undefined}
            />
          </WaterfallRow>
        ))}
      </Waterfall>
      {failed && (
        <p className="text-xs text-destructive">
          {t.failedAt(failed.label, t.ms(formatNumber(failed.duration)))}
        </p>
      )}
    </section>
  )
}
