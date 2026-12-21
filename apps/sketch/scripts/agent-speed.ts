import type { ChatEvent } from '../shared/protocol.ts'

import { readdir, readFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export interface SpeedRun {
  dir: string
  brief: string | null
  model: string
  effort: string | null
  firstLandedWriteMs: number | null
  requestsBeforeWrite: number | null
  medianOutputTokensTurn1: number | null
  medianOutputTokensAll: number | null
  truncatedToolCalls: number
  maxTokensStops: number
  greps: number
  previewErrorsPerTurn: number[]
  redReportsPerTurn: number[]
  turnsPreviewNotOk: number
  turn1Ms: number | null
  imageReachedModel: boolean
}

type Measurements = Omit<SpeedRun, 'dir' | 'brief' | 'model' | 'effort'>

function median(values: (number | null)[]): number | null {
  const sorted = values
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length
    ? sorted.length % 2
      ? sorted[middle]!
      : (sorted[middle - 1]! + sorted[middle]!) / 2
    : null
}

export function speedRun(
  events: ChatEvent[],
  transcript: string[],
  demoDir: string,
): Measurements {
  const start = events.find(
    (event) => event.type === 'turn_start' && event.turn === 1,
  )
  const end = events.find(
    (event) => event.type === 'turn_end' && event.turn === 1,
  )
  const write = events.find(
    (event) =>
      event.type === 'tool_end' &&
      event.turn === 1 &&
      (event.name === 'Write' || event.name === 'Edit') &&
      !event.isError,
  )
  const nextStart = events.find(
    (event) => event.type === 'turn_start' && event.turn > 1,
  )
  const requests = new Map<
    string,
    { at: number; tokens: number | null; maxTokens: boolean }
  >()
  const greps = new Set<string>()
  let imageReachedModel = false
  for (const line of transcript) {
    if (!line.trim()) continue
    let row
    try {
      row = JSON.parse(line)
    } catch {
      // A running session can leave an incomplete final line.
      continue
    }
    if (!row) continue
    const blocks = Array.isArray(row.message?.content)
      ? row.message.content
      : []
    if (row.type === 'user') {
      imageReachedModel ||= blocks.some(
        (block: { type: string; content?: { type: string }[] }) =>
          block.type === 'tool_result' &&
          Array.isArray(block.content) &&
          block.content.some((part) => part.type === 'image'),
      )
    }
    if (row.type !== 'assistant' || typeof row.message?.id !== 'string')
      continue
    const at = Date.parse(row.timestamp)
    const previous = requests.get(row.message.id)
    const output = row.message.usage?.output_tokens
    const tokens =
      typeof output === 'number' && Number.isFinite(output) ? output : null
    requests.set(row.message.id, {
      at: previous?.at ?? at,
      tokens:
        previous?.tokens === undefined || previous.tokens === null
          ? tokens
          : tokens === null
            ? previous.tokens
            : Math.max(previous.tokens, tokens),
      maxTokens:
        previous?.maxTokens === true ||
        row.message.stop_reason === 'max_tokens',
    })
    if (!write || at >= write.at || !start || at < start.at) continue
    for (const block of blocks) {
      if (
        block.type !== 'tool_use' ||
        (block.name !== 'Grep' && block.name !== 'Glob')
      )
        continue
      const path = block.input?.path ?? demoDir
      const rel = relative(resolve(demoDir), resolve(demoDir, path))
      if (rel === '..' || rel.startsWith('../') || isAbsolute(rel))
        greps.add(block.id ?? `${row.message.id}:${JSON.stringify(block)}`)
    }
  }
  const allRequests = [...requests.values()]
  const turn1Requests = allRequests.filter(
    (request) =>
      start &&
      request.at >= start.at &&
      request.at <= (end?.at ?? nextStart?.at ?? Infinity),
  )
  const turns = [
    ...new Set(
      events.flatMap((event) => ('turn' in event ? [event.turn] : [])),
    ),
  ].sort((a, b) => a - b)
  const previewErrorsPerTurn = turns.map(() => 0)
  const redReportsPerTurn = turns.map(() => 0)
  let truncatedToolCalls = 0
  for (const event of events) {
    if (event.type !== 'tool_end') continue
    if (
      event.isError &&
      /could not be parsed as JSON|InputValidationError/.test(event.content)
    )
      truncatedToolCalls++
    const index = turns.indexOf(event.turn)
    if (event.content.startsWith('preview: errors.'))
      redReportsPerTurn[index]!++
    let inErrors = false
    for (const line of event.content.split('\n')) {
      if (/^(build|runtime|console) errors:$/.test(line)) inErrors = true
      else if (line.startsWith('- ')) {
        if (inErrors) previewErrorsPerTurn[index]!++
      } else if (line.trim() && !/^\s/.test(line)) inErrors = false
    }
  }
  return {
    firstLandedWriteMs: write && start ? write.at - start.at : null,
    requestsBeforeWrite:
      write && start && allRequests.length
        ? allRequests.filter(
            (request) => request.at >= start.at && request.at < write.at,
          ).length
        : null,
    medianOutputTokensTurn1: median(
      turn1Requests.map((request) => request.tokens),
    ),
    medianOutputTokensAll: median(allRequests.map((request) => request.tokens)),
    truncatedToolCalls,
    maxTokensStops: allRequests.filter((request) => request.maxTokens).length,
    greps: greps.size,
    previewErrorsPerTurn,
    redReportsPerTurn,
    turnsPreviewNotOk: events.filter(
      (event) => event.type === 'turn_end' && event.previewOk === false,
    ).length,
    turn1Ms: start && end ? end.at - start.at : null,
    imageReachedModel,
  }
}

export function speedTable(runs: SpeedRun[]): string {
  const groups = new Map<string, SpeedRun[]>()
  for (const run of runs) {
    const key = JSON.stringify([run.brief, run.model, run.effort])
    const group = groups.get(key) ?? []
    group.push(run)
    groups.set(key, group)
  }
  const headers = [
    'brief',
    'model',
    'effort',
    'runs',
    'firstLandedWriteMs',
    'requestsBeforeWrite',
    'medianOutputTokensTurn1',
    'medianOutputTokensAll',
    'truncatedToolCalls',
    'maxTokensStops',
    'greps',
    'previewErrorsPerTurn',
    'redReportsPerTurn',
    'turnsPreviewNotOk',
    'turn1Ms',
    'imageReachedModel',
  ]
  const rows: unknown[][] = [headers, headers.map(() => '---')]
  for (const group of groups.values()) {
    const first = group[0]!
    const sum = (
      key:
        | 'truncatedToolCalls'
        | 'maxTokensStops'
        | 'greps'
        | 'turnsPreviewNotOk',
    ) => group.reduce((total, run) => total + run[key], 0)
    const perTurn = (key: 'previewErrorsPerTurn' | 'redReportsPerTurn') =>
      Array.from(
        { length: Math.max(...group.map((run) => run[key].length)) },
        (_, index) =>
          group.reduce((total, run) => total + (run[key][index] ?? 0), 0),
      ).join(', ')
    rows.push([
      first.brief,
      first.model,
      first.effort,
      group.length,
      median(group.map((run) => run.firstLandedWriteMs)),
      median(group.map((run) => run.requestsBeforeWrite)),
      median(group.map((run) => run.medianOutputTokensTurn1)),
      median(group.map((run) => run.medianOutputTokensAll)),
      sum('truncatedToolCalls'),
      sum('maxTokensStops'),
      sum('greps'),
      perTurn('previewErrorsPerTurn'),
      perTurn('redReportsPerTurn'),
      sum('turnsPreviewNotOk'),
      median(group.map((run) => run.turn1Ms)),
      group.filter((run) => run.imageReachedModel).length,
    ])
  }
  return rows
    .map(
      (row) =>
        `| ${row.map((value) => String(value).replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ')} |`,
    )
    .join('\n')
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const dir = process.argv[2]
  if (!dir) throw new Error('Usage: agent-speed <arm dir>')
  const runs: SpeedRun[] = []
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort(
    (a, b) => a.name.localeCompare(b.name),
  )) {
    if (!entry.isDirectory()) continue
    const run = JSON.parse(
      await readFile(join(dir, entry.name, 'run.json'), 'utf8'),
    )
    if (!run.speed)
      throw new Error(
        `${entry.name}/run.json has no speed metrics; collect it with a live run first`,
      )
    runs.push({
      ...run.speed,
      dir: entry.name,
      brief: run.brief,
      model: run.model,
      effort: run.effort,
    })
  }
  console.log(speedTable(runs))
}
