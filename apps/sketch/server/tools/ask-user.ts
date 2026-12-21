import type {
  Answers,
  AskQuestion,
  ChatEvent,
  ChatEventBody,
} from '../../shared/protocol.ts'

import { randomUUID } from 'node:crypto'

import { ToolError } from '../errors.ts'

export function askGate(events: ChatEvent[]): string | null {
  const firstVersion = events.some(
    (event) =>
      event.type === 'tool_end' &&
      !event.isError &&
      (event.name === 'Write' || event.name === 'Edit'),
  )
  return firstVersion
    ? 'ask_user is closed: the demo already has a first version. Proceed with your best default and state it in your summary.'
    : null
}

interface Pending {
  chatId: string
  finish(answers?: Answers, error?: Error): void
}

export class QuestionBroker {
  private readonly pending = new Map<string, Pending>()
  private readonly emit: (chatId: string, body: ChatEventBody) => void
  private readonly timeoutMs: number

  constructor(opts: {
    emit(chatId: string, body: ChatEventBody): void
    timeoutMs?: number
  }) {
    this.emit = opts.emit
    this.timeoutMs = Math.min(opts.timeoutMs ?? 600_000, 600_000)
  }

  async ask(
    chatId: string,
    turn: number,
    questions: AskQuestion[],
    signal: AbortSignal,
  ): Promise<Answers> {
    if (!questions.length) throw new ToolError('ask at least 1 question')
    if (questions.length > 3)
      throw new ToolError(
        `ask at most 3 questions; drop ${questions.length - 3}`,
      )
    for (const [index, question] of questions.entries()) {
      const count = question.options.length
      if (count < 2 || count > 6)
        throw new ToolError(
          `question ${index + 1} has ${count} option${count === 1 ? '' : 's'}; give 2 to 6 options, or drop the question`,
        )
    }
    if (signal.aborted) throw new ToolError('cancelled')
    const qid = randomUUID()
    return new Promise<Answers>((resolve, reject) => {
      const finish = (answers?: Answers, error?: Error) => {
        if (!this.pending.delete(qid)) return
        clearTimeout(timer)
        signal.removeEventListener('abort', abort)
        try {
          this.emit(
            chatId,
            error
              ? { type: 'question_resolved', qid, cancelled: true }
              : { type: 'question_resolved', qid, answers },
          )
        } catch (emitError) {
          reject(emitError)
          return
        }
        if (error) reject(error)
        else resolve(answers!)
      }
      const abort = () => finish(undefined, new ToolError('cancelled'))
      const timer = setTimeout(() => finish({}), this.timeoutMs)
      this.pending.set(qid, { chatId, finish })
      signal.addEventListener('abort', abort, { once: true })
      try {
        this.emit(chatId, { type: 'question', turn, qid, questions })
      } catch (error) {
        finish(
          undefined,
          error instanceof Error ? error : new Error(String(error)),
        )
      }
    })
  }

  answer(chatId: string, qid: string, answers: Answers): boolean {
    const pending = this.pending.get(qid)
    if (!pending || pending.chatId !== chatId) return false
    pending.finish(answers)
    return true
  }

  cancelAll(chatId: string): void {
    for (const pending of this.pending.values()) {
      if (pending.chatId === chatId)
        pending.finish(undefined, new ToolError('cancelled'))
    }
  }
}
