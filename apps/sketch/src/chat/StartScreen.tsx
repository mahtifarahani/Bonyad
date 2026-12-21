import type { useSessionList } from '@/lib/use-session-list'
import type { ReactNode } from 'react'

import { SketchLogo } from '@/components/SketchLogo/SketchLogo'
import { Button } from '@bonyad/ui/button'

import { StartList } from './StartList'
import { StartWaves } from './StartWaves'
import { SUGGESTIONS } from './suggestions'
import { tx } from '@/lib/i18n'

export function StartScreen({
  active,
  resource,
  children,
  onSuggestion,
}: {
  active: boolean
  resource: ReturnType<typeof useSessionList>
  children: ReactNode
  onSuggestion(text: string): void
}) {
  const { visible: list, status } = resource
  return (
    <div
      className={
        active
          ? 'sketch-start-hero h-full overflow-x-clip overflow-y-auto [scrollbar-gutter:stable_both-edges]'
          : 'flex min-h-0 flex-1 flex-col'
      }
    >
      {active && <StartWaves />}
      <div
        className={
          active
            ? 'relative mx-auto w-full max-w-[816px] px-6 pb-12'
            : 'contents'
        }
        style={
          active
            ? { paddingBlockStart: 'clamp(3rem, 10svh, 6.25rem)' }
            : undefined
        }
      >
        {active && (
          <div className="sketch-hero-enter mb-8 flex flex-col items-center text-center">
            <p className="sketch-eyebrow">
              <SketchLogo className="size-4" />
              <span>
                {tx(
                  'اسکچ · نمونه‌سازی روی بنیاد',
                  'Sketch · Prototyping on Bonyad',
                )}
              </span>
            </p>
            <h1 className="sketch-headline mt-4 text-foreground">
              {tx('امروز چه صفحه‌ای', 'What page shall we')}{' '}
              <span className="sketch-headline-accent">
                {tx('بسازیم؟', 'build today?')}
              </span>
            </h1>
            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-balance text-muted-foreground sm:text-base">
              {tx(
                'صفحهٔ مورد نظرتان را توضیح دهید تا با کامپوننت‌های بنیاد ساخته و در پیش‌نمایش زنده آماده شود.',
                'Describe the page you want, and it is built with Bonyad components and ready in a live preview.',
              )}
            </p>
          </div>
        )}
        <div className={active ? 'mx-auto w-full max-w-3xl' : 'contents'}>
          {children}
        </div>
        {active && (
          <div className="mt-10">
            {status === 'ready' &&
              list.length === 0 &&
              SUGGESTIONS.length > 0 && (
                <div className="mx-auto mb-8 max-w-3xl">
                  <p className="mb-3 text-center text-xs font-medium text-muted-foreground">
                    {tx('نمونه‌هایی از شرح‌های واقعی', 'Examples of real briefs')}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <Button
                        key={suggestion.key}
                        variant="ghost"
                        data-testid="suggestion-card"
                        className="h-auto w-full flex-col items-start gap-1 rounded-xl border border-border bg-card p-4 text-start shadow-xs [--press-scale:0.99] hover:border-primary/35 hover:bg-card"
                        onClick={() => onSuggestion(suggestion.text)}
                      >
                        <span className="line-clamp-2 text-sm font-medium text-foreground">
                          {suggestion.title}
                        </span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {suggestion.hint}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            <StartList resource={resource} />
          </div>
        )}
      </div>
    </div>
  )
}
