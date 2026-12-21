import { useState } from 'react'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { Separator } from '@bonyad/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  IconBrandGithub,
  IconCheck,
  IconCopy,
  IconPackage,
  IconTerminal2,
} from '@tabler/icons-react'

import { copy, GITHUB_URL, NPM_UI_URL, type Locale } from '../content/copy'
import { BonyadLogo } from './BonyadLogo'

interface CtaFooterProps {
  locale: Locale
}

const PM_COMMANDS = {
  pnpm: 'pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react',
  npm: 'npm install @bonyad/ui @bonyad/ravand @tabler/icons-react',
  bun: 'bun add @bonyad/ui @bonyad/ravand @tabler/icons-react',
} as const

type PackageManager = keyof typeof PM_COMMANDS

export function CtaFooter({ locale }: CtaFooterProps) {
  const t = copy[locale]
  const [pm, setPm] = useState<PackageManager>('pnpm')
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PM_COMMANDS[pm])
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      {/* Asymmetric Bottom CTA Band (Mobbin Claude-inspired) */}
      <section id="quickstart" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-5">
              <p className="kicker mb-4">
                {locale === 'fa' ? '۰۴' : '04'} / {t.nav.quickstart}
              </p>
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                {t.cta.title}
              </h2>
              <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t.cta.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'default', size: 'lg' })}
                >
                  <IconBrandGithub data-icon="inline-start" />
                  <span>{t.cta.primary}</span>
                </a>
                <a
                  href={NPM_UI_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'lg' })}
                >
                  <IconPackage data-icon="inline-start" />
                  <span>{t.cta.secondary}</span>
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="rounded-2xl border border-border bg-muted/40 p-5 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IconTerminal2 className="size-4.5 text-primary" />
                    <h3 className="text-sm font-semibold">{t.cta.cardTitle}</h3>
                  </div>

                  <Tabs
                    value={pm}
                    onValueChange={(value) => setPm(value as PackageManager)}
                  >
                    <TabsList className="h-8 p-0.5">
                      <TabsTrigger value="pnpm" className="px-2.5 text-xs">
                        pnpm
                      </TabsTrigger>
                      <TabsTrigger value="npm" className="px-2.5 text-xs">
                        npm
                      </TabsTrigger>
                      <TabsTrigger value="bun" className="px-2.5 text-xs">
                        bun
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
                  {t.cta.cardDesc}
                </p>

                <div
                  dir="ltr"
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 font-mono text-xs"
                >
                  <code className="min-w-0 wrap-anywhere leading-5 text-foreground">
                    {PM_COMMANDS[pm]}
                  </code>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-xs"
                    onClick={handleCopy}
                    aria-label="Copy install command"
                  >
                    {copied ? (
                      <IconCheck className="size-3.5 text-primary" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </Button>
                </div>

                <p className="mt-3 text-[11px] text-muted-foreground">
                  {t.cta.footnote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-border/70 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <BonyadLogo className="size-5" />
              <span className="text-sm font-medium text-foreground">
                {t.footer.summary}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span>{t.footer.license}</span>
              <Separator orientation="vertical" className="h-3.5" />
              <span>{t.footer.builtWith}</span>
              <Separator orientation="vertical" className="h-3.5" />
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
