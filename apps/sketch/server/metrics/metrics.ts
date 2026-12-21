import type { PreviewReport, SessionMetrics } from '../../shared/protocol.ts'

export type MetricInput =
  | { kind: 'created'; at: number; sessionId: string; model: string }
  | { kind: 'user'; at: number }
  | { kind: 'turn_start'; at: number; turn: number; effort?: string | null }
  | { kind: 'cli'; version: string }
  | { kind: 'tool'; turn: number; name: string }
  | { kind: 'preview'; at: number; report: PreviewReport; step?: number | null }
  | {
      kind: 'turn_end'
      at: number
      turn: number
      usage?: { inputTokens: number; outputTokens: number }
      steps: number | null
      stopReason: string
    }
  | { kind: 'approved'; at: number }
  | { kind: 'unapproved' }

export function emptyMetrics(
  sessionId: string,
  model: string,
  createdAt: number,
): SessionMetrics {
  return {
    cliVersion: null,
    sessionId,
    model,
    createdAt,
    approvedAt: null,
    firstUserAt: null,
    firstGreenPreviewAt: null,
    timeToFirstPreviewMs: null,
    userMessages: 0,
    userMessagesUntilApprove: null,
    errorsHit: [],
    errorsCleared: 0,
    turns: [],
  }
}
export function errorKey(message: string): string {
  return (
    message
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean) ?? ''
  ).slice(0, 200)
}
export function reduceMetrics(
  m: SessionMetrics,
  input: MetricInput,
): SessionMetrics {
  if (input.kind === 'created')
    return emptyMetrics(input.sessionId, input.model, input.at)
  const next: SessionMetrics = {
    ...m,
    errorsHit: [...m.errorsHit],
    turns: m.turns.map((turn) => ({
      ...turn,
      toolCalls: { ...turn.toolCalls },
    })),
  }
  switch (input.kind) {
    case 'user':
      next.userMessages++
      next.firstUserAt ??= input.at
      next.userMessageAts = [...(m.userMessageAts ?? []), input.at]
      break
    case 'turn_start':
      next.turns.push({
        turn: input.turn,
        startedAt: input.at,
        endedAt: null,
        durationMs: null,
        steps: null,
        stepsToFirstGreen: null,
        effort: input.effort ?? null,
        toolCalls: {},
        inputTokens: null,
        outputTokens: null,
        cost: null,
        stopReason: null,
      })
      break
    case 'cli':
      next.cliVersion = input.version
      break
    case 'tool': {
      const turn = next.turns.find((t) => t.turn === input.turn)
      if (turn)
        turn.toolCalls[input.name] = (turn.toolCalls[input.name] ?? 0) + 1
      break
    }
    case 'turn_end': {
      const turn = next.turns.find((t) => t.turn === input.turn)
      if (turn) {
        turn.steps = input.steps
        turn.endedAt = input.at
        turn.durationMs = input.at - turn.startedAt
        turn.inputTokens = input.usage?.inputTokens ?? null
        turn.outputTokens = input.usage?.outputTokens ?? null
        turn.stopReason = input.stopReason
      }
      break
    }
    case 'preview': {
      const errors = [
        ...input.report.buildErrors,
        ...input.report.runtimeErrors,
        ...input.report.consoleErrors,
      ]
        .map(errorKey)
        .filter(Boolean)
      if (input.report.ok) {
        const turn = next.turns.findLast((t) => t.endedAt === null)
        if (turn) turn.stepsToFirstGreen ??= input.step ?? null
        if (next.firstUserAt !== null && next.firstGreenPreviewAt === null) {
          next.firstGreenPreviewAt = input.at
          next.timeToFirstPreviewMs = input.at - next.firstUserAt
        }
        next.errorsCleared = next.errorsHit.filter(
          (error) => !errors.includes(error),
        ).length
      } else
        for (const error of errors)
          if (!next.errorsHit.includes(error)) next.errorsHit.push(error)
      break
    }
    case 'approved':
      next.approvedAt = input.at
      next.userMessagesUntilApprove ??= next.userMessages
      break
    case 'unapproved':
      next.approvedAt = null
      break
  }
  return next
}
