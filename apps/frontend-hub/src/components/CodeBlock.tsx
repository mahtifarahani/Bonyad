import { useState } from 'react'

import { Button } from '@bonyad/ui/button'
import { IconCheck, IconCopy } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

/** A file or snippet, left to right, with a copy button and an optional file name. */
export function CodeBlock({
  code,
  title,
  className,
}: {
  code: string
  title?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <figure
      className={cn('overflow-hidden rounded-lg border bg-muted/40', className)}
      dir="ltr"
    >
      <div className="flex items-center justify-between gap-2 border-b bg-muted/60 px-3 py-1.5">
        <figcaption className="truncate font-mono text-xs text-muted-foreground">
          {title ?? 'snippet'}
        </figcaption>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={copied ? 'Copied' : `Copy ${title ?? 'code'}`}
          onClick={() => void copy()}
        >
          {copied ? <IconCheck /> : <IconCopy />}
        </Button>
      </div>
      {/* Scrolls: reachable by keyboard, named by its file. */}
      <pre
        // A scrolling region must be reachable by keyboard (axe: scrollable-region-focusable).
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label={title ?? 'code'}
        className="max-h-[32rem] overflow-auto p-4 text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-ring"
      >
        <code>{code.trimEnd()}</code>
      </pre>
    </figure>
  )
}
