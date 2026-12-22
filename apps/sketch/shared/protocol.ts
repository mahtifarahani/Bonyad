export interface SelectionRef {
  id: string
  file: string // '' = literal-only selection (menu entry); then line = col = 0
  line: number // 1-based
  col: number // 1-based, UTF-16 units as Oxc emits
  component: string
  tag: string
  label: string // PM words: Persian kind + visible text
  display?: string // kind word shown to the PM (a cell's label says ستون, the PM says سلول)
  text?: string // visible text of the text-owning node, <= 200 chars
  hint?: string // column header of a clicked body cell, label of a form field
  key?: string // nearest React key
  occurrence?: number // zero-based instance at this JSX location and key, omitted for the first
  path?: number[] // [hostIndex, childIndex, ...] from the source fiber's hosts to the visual node
  snapshotTurn: number
}
export interface TrayItem {
  n: number
  selection: SelectionRef[]
  note: string
  shot?: { snap: string; attachment?: string; w: number; h: number }
}
export interface SendBody {
  text: string
  items?: TrayItem[]
  attachments?: string[]
}
export interface SendResult {
  turn: number
  steered: boolean
}
export interface BeforeBody {
  on: boolean
  turn?: number
}
export interface BeforeResult {
  turn: number | null
}
export interface ApproveResult {
  summaryPath: string
}
export type ManualEditResult =
  | { patched: true; file: string; turn: number }
  | { patched: false; reason: 'from_data' | 'ambiguous' }
export type Answers = Record<string, string | string[]>
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
export type Effort = (typeof EFFORTS)[number]

export interface AskQuestion {
  question: string
  options: { label: string; description?: string }[]
  multi?: boolean
  default?: string
}

export interface RouteReport {
  path: string
  title?: string
  ok: boolean
  errors: string[]
  note?: string // why the route was not checked
}

export interface PreviewReport {
  tables?: { rows: number; columns: number }[]
  info?: string[]
  firstScreen?: {
    path: string
    viewportHeight: number
    documentHeight: number
    verticalScroll: boolean
  }
  route?: string // the panel route this check loaded, relative to the demo
  unchecked?: string[] // panel routes this check did not visit
  routes?: RouteReport[] // a sweep: one verdict per route; the flat lists are their union
  ok: boolean // !timedOut && !empty && every list empty
  buildErrors: string[] // Vite error overlay (transform, resolve, guard)
  runtimeErrors: string[] // uncaught errors + the preview ErrorBoundary
  consoleErrors: string[] // console.error lines
  timedOut: boolean
  empty: boolean // the demo has no example.tsx
}

export type ChatEventBody =
  | {
      type: 'user'
      turn: number
      text: string
      steered: boolean
      auto?: true
      items?: TrayItem[]
      attachments?: { id: string; name: string }[]
    }
  | { type: 'waiting'; turn: number }
  | {
      type: 'user_shots'
      turn: number
      shots: { n: number; shot: NonNullable<TrayItem['shot']> }[]
    }
  | {
      type: 'turn_start'
      turn: number
      model: string
      base?: number
      effort?: string
    }
  | { type: 'text'; turn: number; delta: string }
  | { type: 'reasoning'; turn: number; delta: string }
  | {
      type: 'tool_start'
      turn: number
      callId: string
      name: string
      label: string
      input?: Record<string, string>
    }
  | {
      type: 'tool_end'
      turn: number
      callId: string
      name: string
      isError: boolean
      content: string
      durationMs: number
      shot?: string
    }
  | { type: 'question'; turn: number; qid: string; questions: AskQuestion[] }
  | {
      type: 'question_resolved'
      qid: string
      answers?: Answers
      cancelled?: true
    }
  | {
      type: 'turn_end'
      turn: number
      stopReason: string
      error?: string
      previewOk: boolean | null
    }
  | { type: 'restored'; turn: number }
  | { type: 'approved' }
  | { type: 'unapproved' }
  | {
      type: 'manual_edit'
      turn: number
      file: string
      oldText: string
      newText: string
    }
  | {
      type: 'scope_warning'
      turn: number
      outside: { file: string; lines: [number, number][] }[]
      reverted: string[]
    }
  | {
      type: 'items_outcome'
      turn: number
      items: { n: number; done: boolean }[]
    }

export type ChatEvent = ChatEventBody & { seq: number; at: number }

export interface VersionInfo {
  turn: number
  at: number
  kind: 'turn' | 'manual_edit'
  text: string
  items: number
  auto: boolean
  previewOk: boolean | null
  current: boolean
}

/** The language a chat is held in: the agent's replies and the demo's copy and direction. */
export type ChatLocale = 'fa' | 'en'
export const CHAT_LOCALES = ['fa', 'en'] as const

export interface SessionSummary {
  id: string
  title: string
  model: string
  createdAt: number
  lastRunAt: number | null
  approvedAt: number | null
  running: boolean
  turns: number
  effort?: Effort
  /** Missing on chats made before languages: Persian. */
  locale?: ChatLocale
}

export interface ModelsResponse {
  default: string
  models: {
    id: string
    label?: string
    vision: boolean
    efforts: Effort[]
    defaultEffort?: Effort
  }[]
}
/**
 * The AI endpoint a person sets in their own browser (Settings → AI connection). It travels in the
 * AGENT_CONNECTION_HEADER of each request, base64url-encoded JSON; the server keeps it in memory
 * only, for that person's chats, and never writes it to disk.
 */
export interface AgentConnection {
  baseUrl: string
  apiKey?: string
}
export const AGENT_CONNECTION_HEADER = 'x-sketch-agent'

export interface ConfigResponse {
  previewOrigin: string
}

export interface TurnMetrics {
  turn: number
  startedAt: number
  endedAt: number | null
  durationMs: number | null
  steps: number | null // model requests attributed to this turn; null = unknown
  toolCalls: Record<string, number>
  inputTokens: number | null
  outputTokens: number | null
  cost: number | null // only what the endpoint reported, never estimated
  stopReason: string | null
  effort?: string | null
  stepsToFirstGreen?: number | null // steps at the first ok preview check in this turn
}

export interface SessionMetrics {
  cliVersion: string | null
  sessionId: string
  model: string
  createdAt: number
  approvedAt: number | null
  firstUserAt: number | null
  firstGreenPreviewAt: number | null
  timeToFirstPreviewMs: number | null // firstGreenPreviewAt - firstUserAt
  userMessages: number
  userMessagesUntilApprove: number | null
  userMessageAts?: number[] // absent in files written before this field
  errorsHit: string[] // distinct first lines of errors seen in failing reports
  errorsCleared: number // errorsHit entries absent from the latest report, counted when that report is ok
  turns: TurnMetrics[]
}
