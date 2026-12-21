import type {
  ChatEvent,
  PreviewReport,
  SendResult,
  SessionMetrics,
  SessionSummary,
} from '../shared/protocol.ts'

import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { demoDir, snapshotDir } from '../server/paths.ts'
import { readSse } from './sse.ts'

const origin = process.env.SKETCH_URL ?? 'http://127.0.0.1:6010'
const fake = process.env.ACCEPTANCE_PROMPTS === 'fake'
const report = {
  mode: fake ? 'fake' : 'real',
  sessions: [] as string[],
  steps: [] as Record<string, unknown>[],
  metrics: null as unknown,
}
const pause = () => new Promise((resolve) => setTimeout(resolve, 200))
async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(origin + '/api' + path, {
    ...(body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
    signal: AbortSignal.timeout(900_000),
  })
  assert(response.ok, `${path}: HTTP ${response.status}`)
  return response.status === 204 ? (undefined as T) : response.json()
}
async function tree(dir: string): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  async function visit(path: string, prefix = '') {
    for (const entry of (await readdir(path, { withFileTypes: true })).sort(
      (a, b) => a.name.localeCompare(b.name),
    )) {
      const name = prefix + entry.name
      if (entry.isDirectory()) await visit(join(path, entry.name), name + '/')
      else
        result[name] = (await readFile(join(path, entry.name))).toString(
          'base64',
        )
    }
  }
  await visit(dir)
  return result
}
const cursors = new Map<string, number>()
async function send(id: string, text: string) {
  const sent = await api<SendResult>(`/sessions/${id}/messages`, { text })
  const response = await fetch(
    `${origin}/api/sessions/${id}/events?after=${cursors.get(id) ?? 0}`,
    { signal: AbortSignal.timeout(900_000) },
  )
  assert(response.ok && response.body, 'SSE unavailable')
  const reader = response.body.getReader()
  const seen: ChatEvent[] = []
  let ended = false
  let failure: unknown
  const consume = (async () => {
    try {
      for await (const event of readSse<ChatEvent>(reader)) {
        cursors.set(id, event.seq)
        seen.push(event)
        if (event.type === 'question')
          await api(`/sessions/${id}/answer`, {
            qid: event.qid,
            answers: Object.fromEntries(
              event.questions.map((q) => [q.question, q.options[0]!.label]),
            ),
          })
        if (event.type === 'turn_end' && event.turn >= sent.turn) ended = true
      }
    } catch (error) {
      failure = error
    }
  })()
  const deadline = Date.now() + 900_000
  try {
    while (true) {
      if (failure) throw failure
      assert(Date.now() < deadline, 'Session did not become idle')
      if (ended) {
        const session = (await api<SessionSummary[]>('/sessions')).find(
          (s) => s.id === id,
        )
        assert(session, 'Session disappeared')
        if (!session.running) break
      }
      await pause()
    }
  } finally {
    await reader.cancel()
    await consume
  }
  return seen
}
async function step(n: number, work: () => Promise<unknown>, required = true) {
  const start = Date.now()
  try {
    report.steps.push({
      step: n,
      pass: true,
      detail: await work(),
      durationMs: Date.now() - start,
    })
  } catch (error) {
    report.steps.push({
      step: n,
      pass: false,
      error: error instanceof Error ? error.message : String(error),
      durationMs: Date.now() - start,
    })
    if (required) process.exitCode = 1
  }
}
let first: SessionSummary
let snapshot: Record<string, string>
let turnOneAgentText = ''
try {
  first = await api<SessionSummary>('/sessions', {})
  report.sessions.push(first.id)
  const demo = demoDir(first.id)
  await step(1, async () => {
    const events = await send(
      first.id,
      fake
        ? 'BUILD'
        : 'یک صفحهٔ فهرست برای تأمین‌کننده‌ها بساز، با جدول نام، شهر و وضعیت، و یک دکمهٔ «تأمین‌کنندهٔ جدید» که یک پنجره با فرم نام و شهر باز می‌کند.',
    )
    const lastText = events.findLastIndex(
      (e) => e.type === 'text' && e.turn === 1,
    )
    let start = lastText
    while (start > 0 && events[start - 1]?.type === 'text') start--
    turnOneAgentText = events
      .slice(start, lastText + 1)
      .map((e) => (e.type === 'text' ? e.delta : ''))
      .join('')
    assert(turnOneAgentText.trim(), 'Missing turn 1 final agent text')
    const end = events.find((e) => e.type === 'turn_end')
    assert(
      end?.type === 'turn_end' && end.stopReason === 'end_turn',
      'Expected end_turn',
    )
    const check = await api<PreviewReport>(`/sessions/${first.id}/check`, {})
    assert(check.ok, JSON.stringify(check))
    snapshot = await tree(snapshotDir(first.id, 1))
    assert('example.tsx' in (await tree(demo)), 'Missing example.tsx')
    return { check }
  })
  await step(2, async () => {
    await send(
      first.id,
      fake
        ? 'CHANGE'
        : 'ستون شهر را حذف کن و عنوان دکمه را «افزودن تأمین‌کننده» کن.',
    )
    const check = await api<PreviewReport>(`/sessions/${first.id}/check`, {})
    assert(check.ok, JSON.stringify(check))
    assert.notDeepEqual(await tree(demo), snapshot)
    return { check }
  })
  await step(3, async () => {
    await api(`/sessions/${first.id}/restore`, { turn: 1 })
    assert.deepEqual(await tree(demo), await tree(snapshotDir(first.id, 1)))
  })
  await step(4, async () => {
    await api(`/sessions/${first.id}/approve`, {})
    const summary = await readFile(join(demo, 'summary.md'), 'utf8')
    const agentText = summary
      .split('## Agent summary\n\n')[1]
      ?.split('\n\n## Files')[0]
      ?.trim()
    assert.equal(
      agentText,
      turnOneAgentText.trim(),
      'Restored summary must match turn 1 final agent text',
    )
    for (const heading of [
      '# sketch summary',
      '## Request',
      '## Messages',
      '## Agent summary',
      '## Files',
      '## Mock endpoints',
      '## Screenshot',
    ])
      assert(summary.split('\n').includes(heading), `Missing ${heading}`)
  })
  await step(5, async () => {
    const metrics = await api<SessionMetrics>(`/metrics/${first.id}`)
    report.metrics = {
      model: metrics.model,
      turns: metrics.turns.length,
      timeToFirstPreviewMs: metrics.timeToFirstPreviewMs,
    }
    assert(metrics.turns.length >= 2)
    assert(metrics.timeToFirstPreviewMs !== null)
    assert.equal(metrics.model, first.model)
  })
} catch (error) {
  report.steps.push({
    pass: false,
    error: error instanceof Error ? error.message : String(error),
  })
  process.exitCode = 1
}
console.log(JSON.stringify(report, null, 2))
