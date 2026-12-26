import {
  type UiTool,
  type UiToolResult,
  UiView,
  type UiViewState,
} from '@bonyad/agent'
import { Button } from '@bonyad/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@bonyad/ui/collapsible'
import { IconChevronDown } from '@tabler/icons-react'

import { useAssistantMessages } from '../../messages'
import type { Question } from '../../questions'

export interface AssistantTurnProps {
  tool: UiTool
  question: Question
  /** What is on screen, from the moment the tool runs. */
  view?: UiViewState
  /** What the model gets back, once everything has loaded. */
  result?: UiToolResult
}

/** One question with its answer: the view, the model's sentence, and what went to and from the model. */
export function AssistantTurn({
  tool,
  question,
  view,
  result,
}: AssistantTurnProps) {
  const { t } = useAssistantMessages()
  const denied = view?.blocks.some((block) => block.status === 'denied')
  return (
    <li className="flex flex-col gap-4">
      <p className="max-w-[85%] self-end rounded-2xl rounded-ee-md bg-primary px-4 py-2.5 text-primary-foreground">
        <span className="sr-only">{t.you}: </span>
        {question.ask}
      </p>
      <div className="flex w-full max-w-2xl flex-col gap-3">
        <span className="sr-only">{t.assistant}: </span>
        {view && <UiView tool={tool} view={view} />}
        {result && (
          <>
            <p>
              {denied && question.deniedReply
                ? question.deniedReply
                : question.reply}
            </p>
            <Collapsible>
              <CollapsibleTrigger
                render={<Button variant="ghost" size="sm" className="-ms-2" />}
              >
                {t.behindScenes}
                <IconChevronDown
                  data-icon="inline-end"
                  aria-hidden="true"
                  className="transition-transform in-aria-expanded:rotate-180"
                />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid gap-3 pt-2">
                  <Json title={t.modelSent} value={question.call} />
                  <Json title={t.modelRead} value={result} />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </>
        )}
      </div>
    </li>
  )
}

function Json({ title, value }: { title: string; value: unknown }) {
  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <figcaption className="text-xs text-muted-foreground">{title}</figcaption>
      <pre
        dir="ltr"
        className="rounded-lg bg-muted p-3 text-start font-mono text-xs/relaxed break-words whitespace-pre-wrap"
      >
        {JSON.stringify(value, null, 2)}
      </pre>
    </figure>
  )
}
