import type { ComponentType } from 'react'

import { Spinner } from '@bonyad/ui/spinner'
import { lazy, Suspense, useLayoutEffect } from 'react'

import { Ready } from './host.tsx'

const demos = import.meta.glob<{ default: ComponentType }>(
  '@sketch-demos/*/example.tsx',
)

// The demo files' text, to know a panel's language before its module loads: an English panel's
// example.tsx renders <MiniPanel locale="en" …>.
const sources = import.meta.glob<string>('@sketch-demos/*/example.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function isEnglish(sessionId: string | undefined): boolean {
  const source = Object.entries(sources).find(([path]) =>
    path.endsWith(`/${sessionId}/example.tsx`),
  )?.[1]
  if (source !== undefined) return /\blocale="en"/.test(source)
  return !navigator.language.startsWith('fa')
}

// One lazy component per demo module, made once (never during render).
const lazyDemos = new Map(
  Object.entries(demos).map(([path, load]) => [path, lazy(load)]),
)

export function DemoRoute({ sessionId }: { sessionId: string | undefined }) {
  const Demo = [...lazyDemos].find(([path]) =>
    path.endsWith(`/${sessionId}/example.tsx`),
  )?.[1]
  const en = isEnglish(sessionId)
  useLayoutEffect(() => {
    document.documentElement.lang = en ? 'en' : 'fa'
    document.documentElement.dir = en ? 'ltr' : 'rtl'
  }, [en])
  if (!Demo)
    return (
      <div data-sketch-empty>
        {en ? 'Nothing has been built yet.' : 'هنوز چیزی ساخته نشده است.'}
      </div>
    )
  return (
    <Suspense
      fallback={
        <output
          data-sketch-loading
          className="flex min-h-80 items-center justify-center gap-3 text-muted-foreground"
        >
          <Spinner />
          {en ? 'Loading the preview…' : 'در حال بارگذاری پیش‌نمایش…'}
        </output>
      }
    >
      <Demo />
      <Ready />
    </Suspense>
  )
}
