import type { useSessionList } from '@/lib/use-session-list'
import type { ReactNode } from 'react'

import { Button } from '@bonyad/ui/button'

import { StartList } from './StartList'
import { SUGGESTIONS } from './suggestions'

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
          ? 'h-full overflow-y-auto [scrollbar-gutter:stable_both-edges]'
          : 'flex min-h-0 flex-1 flex-col'
      }
    >
      <div
        className={
          active ? 'mx-auto w-full max-w-[816px] px-6 pb-6' : 'contents'
        }
        style={
          active
            ? { paddingBlockStart: 'clamp(80px, calc(38svh - 90px), 320px)' }
            : undefined
        }
      >
        {active && (
          <h1 className="mb-6 text-center text-3xl font-medium leading-[1.3] text-foreground">
            امروز چه صفحه‌ای بسازیم؟
          </h1>
        )}
        {children}
        {active && (
          <div className="mt-8">
            {status === 'ready' && list.length === 0 && (
              <div className="mb-8">
                <p className="mb-3 text-xs font-medium text-muted-foreground">
                  نمونه‌هایی از شرح‌های واقعی
                </p>
                {SUGGESTIONS.map((suggestion) => (
                  <Button
                    key={suggestion.key}
                    variant="ghost"
                    data-testid="suggestion-card"
                    className="h-auto w-full flex-col items-start gap-1 rounded-xl border border-border p-4 text-start [--press-scale:0.99] hover:bg-muted"
                    onClick={() => onSuggestion(suggestion.text)}
                  >
                    <span className="line-clamp-2 text-sm font-medium text-foreground">
                      {suggestion.title}
                    </span>
                    <span className="text-sm font-normal text-muted-foreground">
                      {suggestion.hint}
                    </span>
                  </Button>
                ))}
              </div>
            )}
            <StartList resource={resource} />
          </div>
        )}
      </div>
    </div>
  )
}
