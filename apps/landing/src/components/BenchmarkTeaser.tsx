import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import { useLocale } from '@bonyad/ui/locale'
import { IconArrowRight } from '@tabler/icons-react'

import { benchmark, strongest, totalRuns } from '../content/benchmark'
import { useI18n } from '../i18n/context'
import { Fill, NameList, useBenchmarkFormat, Versus } from './BenchmarkParts'
import { SiteLink } from './SiteLink'

/** The home page's strip: Bonyad's two widest leads, or a plain invitation when it has fewer. */
export function BenchmarkTeaser() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { formatMetric, stackName } = useBenchmarkFormat()
  const t = copy.benchmark

  // Made-up numbers stay off the published home page.
  if (benchmark.sample && import.meta.env.PROD) return null

  return (
    <section aria-label={copy.nav.benchmark} className="border-b bg-card/40">
      <div className="mx-auto flex min-h-24 max-w-6xl flex-col gap-x-8 gap-y-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center">
        {strongest.length === 2 ? (
          strongest.map((duel) => (
            <p key={duel.metric} className="flex items-center gap-3">
              <strong className="shrink-0 text-3xl font-semibold tracking-tight">
                {formatMetric(duel.metric, duel.own.value!)}
              </strong>
              <span className="text-sm leading-snug">
                {t.metrics[duel.metric].label}
                <span className="block text-muted-foreground">
                  <Versus duel={duel} />
                </span>
              </span>
            </p>
          ))
        ) : (
          <p className="text-base">
            <Fill
              text={t.teaser.neutral}
              values={{
                runs: formatNumber(totalRuns),
                rivals: (
                  <NameList
                    names={benchmark.stacks
                      .filter(({ id }) => id !== 'bonyad')
                      .map(({ id }) => stackName(id))}
                  />
                ),
              }}
            />
          </p>
        )}
        {benchmark.sample && (
          <Badge variant="secondary" color="warning">
            {t.sampleTitle}
          </Badge>
        )}
        <SiteLink
          to="/benchmark"
          className={buttonVariants({
            variant: 'outline',
            className: 'w-fit lg:ms-auto',
          })}
        >
          {t.teaser.link}
          <IconArrowRight className="rtl:rotate-180" data-icon="inline-end" />
        </SiteLink>
      </div>
    </section>
  )
}
