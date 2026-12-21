import { useEffect, useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { IconCheck, IconCopy, IconExclamationCircle } from '@tabler/icons-react'
import type { Locale } from '../content/copy'

export function CopyButton({
  locale,
  label,
  getText,
}: {
  locale: Locale
  label: string
  getText: () => string
}) {
  const [feedback, setFeedback] = useState<'copied' | 'error'>()
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(undefined), 2000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const message =
    feedback === 'copied'
      ? locale === 'fa'
        ? 'کپی شد'
        : 'Copied'
      : locale === 'fa'
        ? 'متن را دستی کپی کنید'
        : 'Select and copy manually'

  return (
    <span className="relative inline-flex">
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
