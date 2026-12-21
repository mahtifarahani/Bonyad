import type { ComponentProps } from 'react'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { CodeBlock } from './CodeBlock'

/** Fenced code (`<pre><code class="language-x">`) as a CodeBlock with a copy button. */
function Pre({ children }: ComponentProps<'pre'>) {
  const code = (
    children as
      | { props?: { children?: unknown; className?: string } }
      | undefined
  )?.props
  const language = code?.className?.replace('language-', '')
  return (
    <CodeBlock
      code={String(code?.children ?? '')}
      title={language}
      className="not-prose my-4"
    />
  )
}

/** A Markdown document (READMEs, docs/) in the hub's typography; fenced code gets a CodeBlock. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-neutral max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-table:block prose-table:overflow-x-auto prose-code:before:content-none prose-code:after:content-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: Pre }}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
