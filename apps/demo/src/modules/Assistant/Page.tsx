import { useEffect, useMemo, useRef, useState } from 'react'

import type { UiToolResult, UiViewState } from '@bonyad/agent'
import { PageLayout } from '@bonyad/ravand/layouts'
import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { IconMessageChatbot, IconRefresh } from '@tabler/icons-react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'

import { AssistantTurn } from './components/AssistantTurn'
import { useAssistantMessages } from './messages'
import { type Question, QUESTIONS } from './questions'
import { createAssistantTool } from './tool'

interface Turn {
  id: number
  question: Question
  view?: UiViewState
  result?: UiToolResult
}

/**
 * An assistant that answers with the panel's own UI. The questions and the model's tool calls are
 * written in advance; everything after the call is what a real assistant would run.
 */
export function AssistantPage() {
  const { locale } = useAssistantMessages()
  const { role } = useDemoRole()
  // Another language or another person is another conversation.
  return <Conversation key={`${locale}-${role}`} />
}

function Conversation() {
  const { locale, t } = useAssistantMessages()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const tool = useMemo(
    () => createAssistantTool({ locale, queryClient, navigate }),
    [locale, queryClient, navigate],
  )
  const [turns, setTurns] = useState<Turn[]>([])
  const listRef = useRef<HTMLOListElement>(null)
  const last = turns.at(-1)

  // Bring the new question to the top, and leave the page alone while its answer loads.
  useEffect(() => {
    if (last?.id === undefined) return
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'start' })
  }, [last?.id])

  const ask = async (question: Question) => {
    const id = (last?.id ?? 0) + 1
    const patch = (values: Partial<Turn>) =>
      setTurns((all) =>
        all.map((turn) => (turn.id === id ? { ...turn, ...values } : turn)),
      )
    setTurns((all) => [...all, { id, question }])
    // A real assistant sends `tool.description` and `tool.parameters` with the question, and the
    // model answers with this call. Its result goes back to the model, which writes the reply.
    const result = await tool.run(question.call, {
      onChange: (view) => patch({ view }),
    })
    patch({ result })
  }

  const busy = last !== undefined && !last.result
  const asked = new Set(turns.map((turn) => turn.question.id))

  return (
    <PageLayout
      width="narrow"
      description={t.description}
      actions={
        turns.length > 0 && (
          <Button variant="outline" onClick={() => setTurns([])}>
            <IconRefresh data-icon="inline-start" aria-hidden="true" />
            {t.clear}
          </Button>
        )
      }
    >
      {turns.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconMessageChatbot aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{t.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.scripted}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ol
          ref={listRef}
          aria-label={t.conversation}
          aria-live="polite"
          aria-busy={busy}
          className="flex flex-col gap-8 *:scroll-mt-20"
        >
          {turns.map(({ id, ...turn }) => (
            <AssistantTurn key={id} tool={tool} {...turn} />
          ))}
        </ol>
      )}
      <fieldset
        aria-label={t.questions}
        className="flex min-w-0 flex-wrap justify-center gap-2"
      >
        {QUESTIONS[locale]
          .filter((question) => !asked.has(question.id))
          .map((question) => (
            <Button
              key={question.id}
              variant="outline"
              disabled={busy}
              className="h-auto min-h-9 whitespace-normal"
              onClick={() => void ask(question)}
            >
              {question.ask}
            </Button>
          ))}
      </fieldset>
    </PageLayout>
  )
}
