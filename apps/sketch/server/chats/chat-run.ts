import type { PreviewReport, SendBody } from '../../shared/protocol.ts'
import type { ChatQuery } from '../agent/sdk.ts'
import type { AgentPlan } from '../tools/policy.ts'
import type { TurnMapState } from './sdk-events.ts'

// Everything the runner remembers about one chat, in three lifetimes.
export class ChatRun {
  // The chat's lifetime: nothing here is cleared by a turn.
  report?: PreviewReport
  shots = 0
  compactions = 0
  // Steers already shown in the transcript that wait at the head of the queue.
  shownSteers = 0
  reserved = false
  checks?: Promise<unknown>

  // Reset when a turn starts (beginTurn), kept after it ends so late readers still see them.
  cancelled = false
  modelError?: string
  writes = 0
  // The last full sweep of this turn, with the write count it started at.
  sweep?: { writes: number; report: PreviewReport }

  // The turn in flight: released together by settle().
  active?: Promise<void>
  release?: () => void
  phase?: 'model' | 'finalizing'
  plan?: { turn: number; plan: AgentPlan }
  extraEdits?: Readonly<Record<string, number>>
  // Released by the turn's finalize, a little before settle().
  query?: ChatQuery
  state?: TurnMapState
  steers = new Map<string, SendBody>()

  beginTurn(extraEdits: Readonly<Record<string, number>>) {
    this.extraEdits = extraEdits
    this.plan = undefined
    this.writes = 0
    this.sweep = undefined
    this.modelError = undefined
    this.cancelled = false
    if (!this.active)
      this.active = new Promise<void>((resolve) => (this.release = resolve))
    this.phase = 'model'
  }

  settle() {
    this.plan = undefined
    this.extraEdits = undefined
    this.active = undefined
    this.phase = undefined
    const release = this.release
    this.release = undefined
    release?.()
  }
}
