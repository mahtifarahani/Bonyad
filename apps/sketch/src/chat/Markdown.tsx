// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default memo(function Markdown({
  children,
  compact = false,
}: {
  children: string
  compact?: boolean
}) {
  return (
    <div
      className={`md ${
        compact
          ? 'leading-[1.6]! [&_:is(h1,h2,h3,h4,h5,h6)]:my-1! [&_:is(h1,h2,h3,h4,h5,h6)]:text-sm! [&_p]:mb-2! [&_:is(ul,ol)]:my-1! [&_li]:my-0! [&_pre]:my-2! [&_pre]:p-2! [&>:last-child]:mb-0!'
          : ''
      }`}
      data-compact={compact || undefined}
      dir="auto"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
})
