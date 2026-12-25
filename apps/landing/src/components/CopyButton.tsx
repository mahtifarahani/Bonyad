import { useEffect, useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { IconCheck, IconCopy, IconExclamationCircle } from '@tabler/icons-react'

import { useI18n } from '../i18n/context'

export function CopyButton({
  label,
  getText,
}: {
  label: string
  getText: () => string
}) {
  const { copy } = useI18n()
  const [feedback, setFeedback] = useState<'copied' | 'error'>()

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(undefined), 2000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const message =
    feedback === 'copied' ? copy.common.copied : copy.common.copyManual

  return (
    <span className="relative inline-flex shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(getText())
            setFeedback('copied')
          } catch {
            setFeedback('error')
          }
        }}
      >
        {feedback === 'copied' ? (
          <IconCheck className="text-primary" />
        ) : feedback === 'error' ? (
          <IconExclamationCircle />
        ) : (
          <IconCopy />
        )}
      </Button>
      <output className="absolute end-0 top-full z-10 rounded-sm bg-foreground px-2 py-1 font-sans text-xs whitespace-nowrap text-background empty:hidden">
        {feedback && message}
      </output>
    </span>
  )
}
