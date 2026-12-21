import { useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconPalette,
  IconRobot,
  IconTerminal2,
} from '@tabler/icons-react'

import { trackPointer } from '../pointer'
import { copy, type Locale } from '../content/copy'

interface PackagesBentoProps {
  locale: Locale
}

export function PackagesBento({ locale }: PackagesBentoProps) {
  const t = copy[locale]
  const isFa = locale === 'fa'
  const [copiedPkg, setCopiedPkg] = useState<string | null>(null)

  const copyCommand = async (name: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd)
      setCopiedPkg(name)
      window.setTimeout(() => setCopiedPkg(null), 1600)
    } catch {
      setCopiedPkg(null)
    }
  }

  return (
    <section id="packages" className="border-b border-border/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Two-tone heading (Mobbin Lens-inspired) */}
        <div className="max-w-2xl">
          <p className="kicker mb-4">
            {locale === 'fa' ? '۰۳' : '03'} / {t.nav.packages}
          </p>
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            <span>{t.bento.titlePrimary}</span>{' '}
            <span className="text-muted-foreground">{t.bento.titleMuted}</span>
          </h2>
          <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t.bento.subtitle}
          </p>
        </div>

        {/* 2-Card DX Showcase (Mobbin Resend DX + Lens-inspired) */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Card 1: OKLCH & Bilingual Specimen */}
          <Card onPointerMove={trackPointer} className="overflow-hidden">
            <CardContent className="pt-6">
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <IconPalette className="size-3.5 text-primary" />
                    theme.css · OKLCH
                  </span>
                  <Badge variant="outline">WCAG AA</Badge>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <div className="space-y-1.5">
                    <div className="h-11 rounded-lg bg-primary shadow-xs" />
                    <div className="font-mono text-[10px] text-muted-foreground">
                      primary
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-11 rounded-lg border border-border bg-secondary" />
                    <div className="font-mono text-[10px] text-muted-foreground">
                      secondary
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-11 rounded-lg border border-border bg-card" />
                    <div className="font-mono text-[10px] text-muted-foreground">
                      card
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-11 rounded-lg border border-border bg-foreground" />
                    <div className="font-mono text-[10px] text-muted-foreground">
                      foreground
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs">
                  <span lang="fa" className="font-semibold">
                    یکان‌بخ · ۱۴۰۵/۰۹/۳۰
                  </span>
                  <span lang="en" className="font-medium text-muted-foreground">
                    Inter · Dec 21, 2026
                  </span>
                </div>
              </div>
            </CardContent>
            <CardHeader>
              <div className="mb-1">
                <Badge variant="secondary">{t.bento.dxCards[0]!.badge}</Badge>
              </div>
              <CardTitle>{t.bento.dxCards[0]!.title}</CardTitle>
              <CardDescription>
                {t.bento.dxCards[0]!.description}
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Card 2: AI & MCP Developer Experience */}
          <Card onPointerMove={trackPointer} className="overflow-hidden">
            <CardContent className="pt-6">
              <div
                dir="ltr"
                className="rounded-xl border border-border bg-muted/40 p-4 font-mono text-xs"
              >
                <div className="flex items-center justify-between pb-3 text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium">
                    <IconRobot className="size-3.5 text-primary" />
                    MCP Knowledge Graph
                  </span>
                  <Badge variant="default">2 Servers</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
                    <span className="text-foreground">@bonyad/ui-mcp</span>
                    <span className="text-[11px] text-primary">
                      45+ components
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
                    <span className="text-foreground">@bonyad/ravand-mcp</span>
                    <span className="text-[11px] text-primary">
                      recipes · scaffold · check
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                    <IconTerminal2 className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">
                      ui_doctor · ravand check · zero drift
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardHeader>
              <div className="mb-1">
                <Badge variant="secondary">{t.bento.dxCards[1]!.badge}</Badge>
              </div>
              <CardTitle>{t.bento.dxCards[1]!.title}</CardTitle>
              <CardDescription>
                {t.bento.dxCards[1]!.description}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Modular Packages Grid */}
        <div className="mt-14">
          <h3 className="mb-5 text-lg font-semibold">
            {t.bento.packagesHeading}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {t.bento.packages.map((pkg) => {
              const isCopied = copiedPkg === pkg.name
              return (
                <Card
                  key={pkg.name}
                  onPointerMove={trackPointer}
                  className="flex flex-col justify-between transition-colors hover:border-primary/40"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="font-mono text-base">
                        <a
                          href={pkg.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-primary"
                        >
                          <span dir="ltr">{pkg.name}</span>
                          <IconExternalLink className="size-3.5 text-muted-foreground" />
                        </a>
                      </CardTitle>
                      <Badge variant="secondary">{pkg.version}</Badge>
                    </div>
                    <CardDescription className="pt-1 leading-relaxed">
                      {pkg.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <button
                      type="button"
                      dir="ltr"
                      onClick={() => copyCommand(pkg.name, pkg.command)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-primary/40"
                    >
                      <span className="text-start wrap-anywhere">
                        {pkg.command}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-muted-foreground">
                        {isCopied ? (
                          <>
                            <IconCheck className="size-3.5 text-primary" />
                            <span className="font-sans text-[11px] text-primary">
                              {isFa ? 'کپی شد' : 'Copied'}
                            </span>
                          </>
                        ) : (
                          <IconCopy className="size-3.5" />
                        )}
                      </span>
                    </button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
