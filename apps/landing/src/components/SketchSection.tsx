import { Link } from '@tanstack/react-router'
import { buttonVariants } from '@bonyad/ui/button'
import { useLocale } from '@bonyad/ui/locale'
import { IconArrowRight, IconTerminal2 } from '@tabler/icons-react'

import { sketchCommands } from '../content/sketch'
import { useI18n } from '../i18n/context'
import { BidiText } from './BidiText'
import { CopyButton } from './CopyButton'
import { SketchDemo } from './SketchDemo'
import { SketchLogo } from './SketchLogo'

export function SketchSection() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { sketch } = copy

  return (
    <section id="sketch" className="border-b bg-card/40">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-12">
        <div>
          <p className="kicker mb-4">
            <SketchLogo className="size-4 shrink-0" />
            {sketch.kicker}
          </p>
          <h2 className="section-title">{sketch.title}</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground">
            {sketch.subtitle}
          </p>

          <ol className="mt-6 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {sketch.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary">
                  {formatNumber(index + 1)}
                </span>
                <span>
                  <BidiText text={step} />
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/sketch" className={buttonVariants()}>
              {sketch.seeSketch}
              <IconArrowRight
                className="rtl:rotate-180"
                data-icon="inline-end"
              />
            </Link>
            <Link
              to="/sketch"
              hash="run"
              className={buttonVariants({ variant: 'outline' })}
            >
              <IconTerminal2 data-icon="inline-start" />
              {sketch.runLocally}
            </Link>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <SketchDemo compact />

          <div className="min-w-0 rounded-xl border bg-card p-4 shadow-md">
            <div className="flex items-center justify-between gap-3">
              <h3 className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold">
                <IconTerminal2 className="size-4 shrink-0 text-primary" />
                <span className="truncate">{sketch.terminalTitle}</span>
              </h3>
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  dir="ltr"
                  className="hidden rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline-block"
                >
                  localhost:6010
                </span>
                <CopyButton
                  label={sketch.copyLabel}
                  getText={() => sketchCommands}
                />
              </div>
            </div>
            <pre
              dir="ltr"
              className="mt-3 overflow-x-auto rounded-lg bg-muted p-3.5 text-start font-mono text-xs leading-relaxed"
            >
              <code>{sketchCommands}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  )
}
