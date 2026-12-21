// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type {
  Answers,
  AskQuestion,
  ChatEvent,
  TrayItem,
} from '../../shared/protocol.ts'
import { tx } from '@/lib/i18n'
import { formatNumber } from '@/lib/intl'

export type ChatEntry = { key: string; turn: number } & (
  | { type: 'waiting' }
  | {
      type: 'user'
      text: string
      steered: boolean
      items?: TrayItem[]
      attachments?: { id: string; name: string }[]
      auto?: boolean
    }
  | { type: 'text'; text: string }
  | { type: 'reasoning'; text: string }
  | {
      type: 'tool'
      name: string
      label: string
      callId: string
      running: boolean
      isError?: boolean
      content?: string
      durationMs?: number
      shot?: string
    }
  | {
      type: 'question'
      qid: string
      questions: AskQuestion[]
      answers?: Answers
      cancelled?: boolean
    }
  | { type: 'status'; text: string }
  | { type: 'manual'; text: string }
  | { type: 'error'; text?: string }
  | {
      type: 'divider'
      stopReason: string
      previewOk: boolean | null
      at: number
    }
)
export type TurnActivityState = 'running' | 'succeeded' | 'failed' | 'inactive'
type ThreadRow =
  | { kind: 'entry'; key: string; entry: ChatEntry; index?: number }
  | {
      kind: 'activity'
      key: string
      entries: ChatEntry[]
      state: TurnActivityState
      writing: boolean
    }
export type TrayEvent = Extract<
  ChatEvent,
  { type: 'turn_start' | 'user' | 'restored' | 'manual_edit' | 'items_outcome' }
>
export interface ChatState {
  entries: ChatEntry[]
  lastSeq: number
  activeTurn: number | null
  approved: boolean
  endedTurns: number[]
  restored: number
  writes: number
  edits: number
  lastEnd: { n: number; writes: number; turn: number }
  headTurn: number
  trayEvents: TrayEvent[]
  timing: Map<number, { startedAt: number; endedAt: number | null }>
  outcomes: Map<number, Map<number, boolean>>
}

export function initialChatState(): ChatState {
  return {
    entries: [],
    lastSeq: 0,
    activeTurn: null,
    approved: false,
    endedTurns: [],
    restored: 0,
    writes: 0,
    edits: 0,
    lastEnd: { n: 0, writes: 0, turn: 0 },
    headTurn: 0,
    trayEvents: [],
    timing: new Map(),
    outcomes: new Map(),
  }
}

const WRITE_TOOLS = new Set(['Write', 'Edit', 'delete_file'])

export function applyChatEvent(state: ChatState, e: ChatEvent): ChatState {
  if (e.seq <= state.lastSeq) return state
  let timing = state.timing
  if (e.type === 'turn_start') {
    timing = new Map(timing).set(e.turn, {
      startedAt: e.at,
      endedAt:
        state.entries.findLast(
          (entry): entry is Extract<ChatEntry, { type: 'divider' }> =>
            entry.type === 'divider' && entry.turn === e.turn,
        )?.at ?? null,
    })
  } else if (e.type === 'turn_end' && timing.has(e.turn)) {
    timing = new Map(timing).set(e.turn, {
      ...timing.get(e.turn)!,
      endedAt: e.at,
    })
  }
  let outcomes = state.outcomes
  if (e.type === 'items_outcome') {
    const items = new Map(outcomes.get(e.turn))
    for (const item of e.items) items.set(item.n, item.done)
    outcomes = new Map(outcomes).set(e.turn, items)
  }
  const trayEvent =
    e.type === 'turn_start' ||
    e.type === 'user' ||
    e.type === 'restored' ||
    e.type === 'manual_edit' ||
    e.type === 'items_outcome'
  return {
    entries: projectChatEvent(state.entries, e),
    lastSeq: e.seq,
    activeTurn:
      e.type === 'turn_start' || e.type === 'waiting'
        ? e.turn
        : e.type === 'turn_end'
          ? null
          : state.activeTurn,
    approved:
      e.type === 'approved'
        ? true
        : e.type === 'unapproved'
          ? false
          : state.approved,
    endedTurns:
      e.type === 'turn_end' || e.type === 'manual_edit'
        ? [...new Set([...state.endedTurns, e.turn])]
        : state.endedTurns,
    headTurn:
      e.type === 'turn_end' || e.type === 'restored' || e.type === 'manual_edit'
        ? e.turn
        : state.headTurn,
    restored: e.type === 'restored' ? state.restored + 1 : state.restored,
    edits: e.type === 'manual_edit' ? state.edits + 1 : state.edits,
    writes:
      e.type === 'turn_end'
        ? 0
        : e.type === 'tool_end' && !e.isError && WRITE_TOOLS.has(e.name)
          ? state.writes + 1
          : state.writes,
    lastEnd:
      e.type === 'turn_end'
        ? { n: state.lastEnd.n + 1, writes: state.writes, turn: e.turn }
        : state.lastEnd,
    trayEvents: trayEvent ? [...state.trayEvents, e] : state.trayEvents,
    timing,
    outcomes,
  }
}

function projectChatEvent(entries: ChatEntry[], e: ChatEvent): ChatEntry[] {
  const key = `s${e.seq}`
  if (e.type === 'scope_warning' || e.type === 'items_outcome') return entries
  if (e.type === 'user_shots')
    return entries.map((x) =>
      x.type === 'user' && x.turn === e.turn && !x.steered
        ? {
            ...x,
            items: x.items?.map((item) => {
              const found = e.shots.find((s) => s.n === item.n)
              return found ? { ...item, shot: found.shot } : item
            }),
          }
        : x,
    )
  if (e.type === 'waiting')
    return [...entries, { key, type: 'waiting', turn: e.turn }]
  if (
    e.type === 'text' ||
    e.type === 'reasoning' ||
    e.type === 'tool_start' ||
    e.type === 'turn_end'
  )
    entries = entries.filter(
      (entry) => entry.type !== 'waiting' || entry.turn !== e.turn,
    )
  if (e.type === 'text' || e.type === 'reasoning') {
    const last = entries.at(-1)
    if (last?.type === e.type && last.turn === e.turn)
      return [...entries.slice(0, -1), { ...last, text: last.text + e.delta }]
    return [...entries, { key, type: e.type, turn: e.turn, text: e.delta }]
  }
  if (e.type === 'user')
    return [
      ...entries,
      {
        key,
        type: 'user',
        turn: e.turn,
        text: e.text,
        steered: e.steered,
        auto: e.auto,
        ...(e.items?.length ? { items: e.items } : {}),
        ...(e.attachments?.length ? { attachments: e.attachments } : {}),
      },
    ]
  if (e.type === 'tool_start')
    return [
      ...entries,
      {
        key,
        type: 'tool',
        turn: e.turn,
        callId: e.callId,
        name: e.name,
        label: e.label,
        running: true,
      },
    ]
  if (e.type === 'tool_end')
    return entries.map((x) =>
      x.type === 'tool' && x.callId === e.callId
        ? {
            ...x,
            running: false,
            isError: e.isError,
            content: e.content,
            durationMs: e.durationMs,
            shot: e.shot,
          }
        : x,
    )
  if (e.type === 'question')
    return [
      ...entries,
      {
        key,
        type: 'question',
        turn: e.turn,
        qid: e.qid,
        questions: e.questions,
      },
    ]
  if (e.type === 'question_resolved')
    return entries.map((x) =>
      x.type === 'question' && x.qid === e.qid
        ? { ...x, answers: e.answers, cancelled: e.cancelled }
        : x,
    )
  if (e.type === 'turn_end')
    return [
      ...entries.map((entry) =>
        entry.type === 'tool' && entry.turn === e.turn && entry.running
          ? { ...entry, running: false, isError: true }
          : entry,
      ),
      ...(e.stopReason === 'error'
        ? [
            {
              key: `${key}-error`,
              type: 'error' as const,
              turn: e.turn,
              text: e.error,
            },
          ]
        : []),
      {
        key,
        type: 'divider',
        turn: e.turn,
        stopReason: e.stopReason,
        previewOk: e.previewOk,
        at: e.at,
      },
    ]
  if (e.type === 'manual_edit')
    return [
      ...entries,
      {
        key,
        type: 'manual',
        turn: e.turn,
        text: tx(
          `متن «${e.oldText}» به «${e.newText}» تغییر کرد.`,
          `Text “${e.oldText}” changed to “${e.newText}”.`,
        ),
      },
    ]
  if (e.type === 'restored')
    return [
      ...entries,
      {
        key,
        type: 'status',
        turn: e.turn,
        text: tx(
          `به نسخهٔ نوبت ${formatNumber(e.turn)} برگشت.`,
          `Went back to the version of turn ${formatNumber(e.turn)}.`,
        ),
      },
    ]
  if (e.type === 'approved' || e.type === 'unapproved')
    return [
      ...entries,
      {
        key,
        type: 'status',
        turn: 0,
        text:
          e.type === 'approved'
            ? tx('تأیید شد.', 'Approved.')
            : tx('تأیید لغو شد.', 'Approval removed.'),
      },
    ]
  return entries
}
export function groupThreadEntries(
  entries: ChatEntry[],
  activeTurn: number | null = null,
): ThreadRow[] {
  const stateByTurn = new Map<number, TurnActivityState>()
  for (const entry of entries) {
    if (entry.type === 'error') stateByTurn.set(entry.turn, 'failed')
    else if (
      entry.type === 'divider' &&
      stateByTurn.get(entry.turn) !== 'failed'
    ) {
      stateByTurn.set(entry.turn, 'succeeded')
    }
  }

  // The answer renders outside the activity group from its first token, in the
  // place it keeps once the turn succeeds, so nothing jumps when the turn ends.
  // While running, the latest text counts as the answer until a tool or more
  // reasoning follows it, which turns it back into narration.
  const finalTextByTurn = new Map<number, ChatEntry>()
  for (const entry of entries) {
    const state = stateByTurn.get(entry.turn)
    const live = state == null && entry.turn === activeTurn
    if (state !== 'succeeded' && !live) continue
    if (entry.type === 'text' && entry.text?.trim())
      finalTextByTurn.set(entry.turn, entry)
    else if (live && (entry.type === 'tool' || entry.type === 'reasoning'))
      finalTextByTurn.delete(entry.turn)
  }

  // A message that joined a turn splits its activity where the model took it,
  // as the fx CLI shows a steer: what the turn did before stays above the
  // message, what it did after goes below. A question splits it the same way,
  // so the work after the answer never lands above the question. Each part
  // opens where its first entry is; the first keeps the key a whole group has.
  const activityByPart = new Map<
    string,
    { turn: number; entries: ChatEntry[] }
  >()
  const activityEntries = new Set<ChatEntry>()
  const anchorPart = new Map<number, string>()
  const lastPartOfTurn = new Map<number, string>()
  const partOfTurn = new Map<number, { part: number; breaks: number }>()
  let breaks = 0
  entries.forEach((entry, index) => {
    if (entry.type === 'user') breaks += 1
    if (entry.type === 'user') return
    const previous = partOfTurn.get(entry.turn)
    const part =
      previous == null
        ? 0
        : previous.breaks === breaks
          ? previous.part
          : previous.part + 1
    const key =
      part === 0
        ? `activity-turn-${entry.turn}`
        : `activity-turn-${entry.turn}-${part}`
    if (previous?.part !== part) anchorPart.set(index, key)
    partOfTurn.set(entry.turn, { part, breaks })
    lastPartOfTurn.set(entry.turn, key)
    if (entry.type === 'question') breaks += 1
    if (
      entry.type === 'divider' ||
      entry.type === 'status' ||
      entry.type === 'manual' ||
      entry.type === 'question' ||
      finalTextByTurn.get(entry.turn) === entry
    )
      return
    const activity = activityByPart.get(key)
    if (activity) activity.entries.push(entry)
    else activityByPart.set(key, { turn: entry.turn, entries: [entry] })
    activityEntries.add(entry)
  })

  const activityRow = (key: string): ThreadRow | null => {
    const activity = activityByPart.get(key)
    if (!activity?.entries.length) return null
    const { turn } = activity
    const live = !stateByTurn.has(turn) && turn === activeTurn
    const last = lastPartOfTurn.get(turn) === key
    return {
      kind: 'activity',
      key,
      entries: activity.entries,
      state:
        stateByTurn.get(turn) ??
        (!last ? 'succeeded' : live ? 'running' : 'inactive'),
      writing: last && live && finalTextByTurn.has(turn),
    }
  }

  // A turn's activity opens the turn, above its answer, in the order it happened. The
  // group is one collapsed line, so activity arriving mid-answer only changes its label.
  const rows: ThreadRow[] = []
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]
    const part = anchorPart.get(index)
    if (part) {
      const row = activityRow(part)
      if (row) rows.push(row)
    }
    if (activityEntries.has(entry)) continue
    rows.push({ kind: 'entry', key: entry.key, entry, index })
  }
  return rows
}

export function pendingQuestion(
  entries: ChatEntry[],
): Extract<ChatEntry, { type: 'question' }> | null {
  return (
    entries.findLast(
      (entry): entry is Extract<ChatEntry, { type: 'question' }> =>
        entry.type === 'question' &&
        entry.answers === undefined &&
        !entry.cancelled,
    ) ?? null
  )
}

export type TurnFile = { path: string; change: 'write' | 'edit' | 'delete' }

export function turnFilesByTurn(entries: ChatEntry[]): Map<number, TurnFile[]> {
  const byTurn = new Map<number, Map<string, TurnFile['change']>>()
  for (const entry of entries) {
    let files = byTurn.get(entry.turn)
    if (!files) byTurn.set(entry.turn, (files = new Map()))
    if (
      entry.type !== 'tool' ||
      entry.running !== false ||
      entry.isError ||
      !entry.label
    )
      continue
    const change =
      entry.name === 'Write'
        ? 'write'
        : entry.name === 'Edit'
          ? 'edit'
          : entry.name === 'delete_file'
            ? 'delete'
            : null
    if (change) files.set(entry.label, change)
  }
  return new Map(
    Array.from(byTurn, ([turn, files]) => [
      turn,
      Array.from(files, ([path, change]) => ({ path, change })),
    ]),
  )
}

export function turnFiles(entries: ChatEntry[], turn: number): TurnFile[] {
  return turnFilesByTurn(entries).get(turn) ?? []
}

export type RunState = 'idle' | 'running' | 'waiting' | 'error' | 'reconnecting'

export function runState(events: {
  activeTurn: number | null
  entries: ChatEntry[]
  connected: boolean
}): RunState {
  if (!events.connected) return 'reconnecting'
  if (pendingQuestion(events.entries)) return 'waiting'
  if (events.activeTurn !== null) return 'running'
  return events.entries.findLast((entry) => entry.type === 'divider')
    ?.stopReason === 'error'
    ? 'error'
    : 'idle'
}
