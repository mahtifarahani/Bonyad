import type { ComponentType } from 'react'

import { localeDirection } from '@bonyad/ui/lib/locale'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Spinner } from '@bonyad/ui/spinner'
import { lazy, Suspense, useLayoutEffect } from 'react'

import { Ready } from './host.tsx'

const demos = import.meta.glob<{ default: ComponentType }>(
  '@sketch-demos/*/example.tsx',
)

// The demo files' text, to know a panel's language and direction before its module loads: a
// non-Persian panel's example.tsx renders <MiniPanel locale="…" …>.
const sources = import.meta.glob<string>('@sketch-demos/*/example.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function resolveLocaleTag(raw: string): string {
  if (raw === 'fa') return 'fa-IR'
  if (raw === 'en') return 'en-US'
  return raw
}

function detectDemoLocale(sessionId: string | undefined): {
  locale: string
  dir: 'rtl' | 'ltr'
} {
  const source = Object.entries(sources).find(([path]) =>
    path.endsWith(`/${sessionId}/example.tsx`),
  )?.[1]
  if (source !== undefined) {
    const localeMatch = /\blocale=["']([^"']+)["']/.exec(source)
    const dirMatch = /\bdir=["'](rtl|ltr)["']/.exec(source)
    const locale = localeMatch ? resolveLocaleTag(localeMatch[1]) : 'fa-IR'
    const dir =
      dirMatch?.[1] === 'ltr' || dirMatch?.[1] === 'rtl'
        ? dirMatch[1]
        : localeDirection(locale)
    return { locale, dir }
  }
  const locale = navigator.language.startsWith('fa') ? 'fa-IR' : 'en-US'
  return { locale, dir: localeDirection(locale) }
}

// One lazy component per demo module, made once (never during render).
const lazyDemos = new Map(
  Object.entries(demos).map(([path, load]) => [path, lazy(load)]),
)

export function DemoRoute({ sessionId }: { sessionId: string | undefined }) {
  const Demo = [...lazyDemos].find(([path]) =>
    path.endsWith(`/${sessionId}/example.tsx`),
  )?.[1]
  const { locale, dir } = detectDemoLocale(sessionId)
  const fa = new Intl.Locale(locale).language === 'fa'
  useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])
  if (!Demo)
    return (
      <LocaleProvider locale={locale}>
        <div data-sketch-empty>
          {fa ? 'هنوز چیزی ساخته نشده است.' : 'Nothing has been built yet.'}
        </div>
      </LocaleProvider>
    )
  return (
    <Suspense
      fallback={
        <LocaleProvider locale={locale}>
          <output
            data-sketch-loading
            className="flex min-h-dvh items-center justify-center gap-3 text-muted-foreground"
          >
            <Spinner />
            {fa ? 'در حال بارگذاری پیش‌نمایش…' : 'Loading the preview…'}
          </output>
        </LocaleProvider>
      }
    >
      <Demo />
      <Ready />
    </Suspense>
  )
}
