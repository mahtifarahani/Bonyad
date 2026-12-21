import type { ComponentType } from 'react'

import { Spinner } from '@bonyad/ui/spinner'
import { lazy, Suspense } from 'react'

import { Ready } from './host.tsx'

const demos = import.meta.glob<{ default: ComponentType }>(
  '@sketch-demos/*/example.tsx',
)

// One lazy component per demo module, made once (never during render).
const lazyDemos = new Map(
  Object.entries(demos).map(([path, load]) => [path, lazy(load)]),
)

export function DemoRoute({ sessionId }: { sessionId: string | undefined }) {
  const Demo = [...lazyDemos].find(([path]) =>
    path.endsWith(`/${sessionId}/example.tsx`),
  )?.[1]
  if (!Demo) return <div data-sketch-empty>هنوز چیزی ساخته نشده است.</div>
  return (
    <Suspense
      fallback={
        <output
          data-sketch-loading
          className="flex min-h-80 items-center justify-center gap-3 text-muted-foreground"
        >
          <Spinner />
          در حال بارگذاری پیش‌نمایش…
        </output>
      }
    >
      <Demo />
      <Ready />
    </Suspense>
  )
}
