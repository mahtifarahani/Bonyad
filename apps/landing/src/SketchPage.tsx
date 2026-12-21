import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { buttonVariants } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { DirectionProvider } from '@bonyad/ui/direction'
import {
  IconArrowRight,
  IconBook,
  IconBrush,
  IconCircleCheck,
  IconDeviceMobile,
  IconKey,
  IconLayoutDashboard,
  IconMessage,
  IconShieldCheck,
  IconTerminal2,
  IconWand,
} from '@tabler/icons-react'

import { CopyButton } from './components/CopyButton'
import { Navbar } from './components/Navbar'
import { SketchDemo } from './components/SketchDemo'
import { SketchLogo } from './components/SketchLogo'
import { Waves } from './components/Waves'
import { type Locale } from './content/copy'
import {
  SKETCH_README,
  SKETCH_URL,
  sketchCommands,
  sketchCopy,
} from './content/sketch'

const stepIcons = [IconMessage, IconWand, IconBrush, IconCircleCheck]
const featureIcons = [
  IconLayoutDashboard,
  IconShieldCheck,
  IconKey,
  IconDeviceMobile,
]

/** /sketch: what Sketch is, how it works, and where to open or run it. */
export function SketchPage() {
  const [locale, setLocale] = useState<Locale>('en')
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )
  const hash = useLocation({ select: (loc) => loc.hash })
  const t = sketchCopy[locale]
  const dir = locale === 'fa' ? 'rtl' : 'ltr'

  useEffect(() => {
    const id = hash.replace(/^#/, '')
    if (!id) return
    const rafId = window.requestAnimationFrame(() => {
      const target = document.getElementById(id)
      if (!target) return
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [hash])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.dir = dir
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t.subtitle)
    document.title = t.title
  }, [locale, dir, dark, t])

  return (
    <DirectionProvider direction={dir}>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar
          locale={locale}
          onToggleLocale={() => setLocale((l) => (l === 'fa' ? 'en' : 'fa'))}
          dark={dark}
          onToggleTheme={() => {
            setDark(!dark)
            try {
              localStorage.setItem('bonyad-docs-theme', dark ? 'light' : 'dark')
            } catch {
              /* Storage may be blocked. */
            }
          }}
        />
        <main>
          <section id="top" className="border-b">
            <div className="intro">
              <div className="relative mx-auto max-w-4xl px-4 text-center">
                <p className="eyebrow">
                  <SketchLogo className="size-5" />
                  {t.badge}
                </p>
                <h1 className="headline">
                  {t.titleMain} <span className="block">{t.titleAccent}</span>
                </h1>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-balance text-foreground/70 sm:text-lg">
                  {t.subtitle}
                </p>
                <div className="hero-actions mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={SKETCH_URL ?? '#run'}
                    {...(SKETCH_URL
                      ? { target: '_blank', rel: 'noreferrer' }
                      : {})}
                    className={buttonVariants({ size: 'lg' })}
                  >
                    {SKETCH_URL ? t.open : t.runLocally}
                    <IconArrowRight
                      className="rtl:rotate-180"
                      data-icon="inline-end"
                    />
                  </a>
                  <a
                    href={SKETCH_README}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'lg',
                    })}
                  >
                    <IconBook data-icon="inline-start" />
                    {t.guide}
                  </a>
                </div>
              </div>
              <Waves locale={locale} />
            </div>
            <div className="mx-auto max-w-6xl px-3 pb-14 sm:px-6 sm:pb-20">
              <SketchDemo locale={locale} />
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="section-title text-center">{t.stepsTitle}</h2>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.steps.map((step, index) => {
                const Icon = stepIcons[index]!
                return (
                  <li key={step.title}>
                    <Card className="h-full">
                      <CardHeader>
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Icon className="size-5 text-primary" aria-hidden />
                          {(index + 1).toLocaleString(locale)}
                        </span>
                        <CardTitle>{step.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </CardContent>
                    </Card>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="border-y bg-muted/30">
            <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
              <h2 className="section-title text-center">{t.featuresTitle}</h2>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {t.features.map((feature, index) => {
                  const Icon = featureIcons[index]!
                  return (
                    <Card key={feature.title}>
                      <CardHeader className="flex flex-row items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <CardTitle>{feature.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm leading-relaxed text-muted-foreground">
                        {feature.body}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </section>

          <section id="run" className="install-band scroll-mt-20">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
              <div>
                <h2 className="section-title">{t.runTitle}</h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
                  {t.runSubtitle}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border bg-card p-4 shadow-md sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
                    <IconTerminal2 className="size-5 text-primary" />
                    {t.runLocally}
                  </h3>
                  <CopyButton
                    locale={locale}
                    label={t.runLocally}
                    getText={() => sketchCommands}
                  />
                </div>
                <pre
                  dir="ltr"
                  className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 text-start font-mono text-sm leading-relaxed"
                >
                  <code>{sketchCommands}</code>
                </pre>
              </div>
            </div>
          </section>

          <footer className="border-t">
            <p
              dir="ltr"
              className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-muted-foreground sm:px-6"
            >
              <a
                href="https://47vigen.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground"
              >
                {t.credit}
              </a>
            </p>
          </footer>
        </main>
      </div>
    </DirectionProvider>
  )
}
