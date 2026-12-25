import type { PropsWithChildren } from 'react'

import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Component, useEffect } from 'react'

export class PreviewErrorBoundary extends Component<
  PropsWithChildren,
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    const { error } = this.state
    return error ? (
      <pre
        data-sketch-error
        dir="ltr"
        className="m-4 overflow-auto rounded-md border border-destructive p-4 text-sm text-destructive"
      >
        {[error.message, ...(error.stack?.split('\n').slice(0, 5) ?? [])].join(
          '\n',
        )}
      </pre>
    ) : (
      this.props.children
    )
  }
}

export function Ready() {
  useEffect(() => {
    document.body.dataset.sketchReady = '1'
  }, [])
  return null
}

/** The page around every demo: Persian RTL by default and an error boundary. The panel itself
 * (router, query client, RavandProvider, MainLayout) is MiniPanel's, so a demo is a real Ravand app. */
export function PreviewHost({ children }: PropsWithChildren) {
  return (
    <DirectionProvider direction="rtl">
      <LocaleProvider locale="fa-IR">
        <div className="min-h-svh bg-background px-6 py-4 text-foreground has-[[data-mini-panel]]:p-0">
          <PreviewErrorBoundary>{children}</PreviewErrorBoundary>
        </div>
      </LocaleProvider>
    </DirectionProvider>
  )
}
