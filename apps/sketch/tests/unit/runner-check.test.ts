import type { AnyFn } from '../mock-types.ts'
import type * as SdkToolsModule from '../../server/tools/sdk-tools.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { PreviewReport } from '../../shared/protocol.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, expect, test, vi } from 'vitest'

import { fakeFiles, fakeLint, fakePreview } from './runner-ports.ts'

const files = fakeFiles()
const preview = fakePreview()
const lint = fakeLint()

const temp = await mkdtemp(join(tmpdir(), 'sketch-check-'))
vi.stubEnv('SKETCH_STATE_DIR', join(temp, 'state'))
vi.stubEnv('SKETCH_DEMOS_DIR', join(temp, 'demos'))
const { Runner } = await import('../../server/chats/runner.ts')
const { ChatStore } = await import('../../server/chats/store.ts')
const { MetricsStore } = await import('../../server/metrics/store.ts')
const { checkPreview, sweepPreview } = preview
const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
const { writeReport } = await import('../../server/tools/preview-feedback.ts')
const { chatDir } = await import('../../server/paths.ts')
const { readEvents, waitForTurnEnd } = await import('../e2e/events.ts')

afterAll(async () => {
  vi.unstubAllEnvs()
  await rm(temp, { recursive: true, force: true })
})

test('normal completion records a thrown post-write check instead of the last green report', async () => {
  const store = new ChatStore(join(temp, 'chats'))
  store.create({ id: 'check', model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(temp, 'metrics'))
  metrics.record('check', {
    kind: 'created',
    sessionId: 'check',
    model: 'fake',
    at: 0,
  })
  let green: PreviewReport | undefined
  let feedback = ''
  let opened = 0
  const close = vi.fn<AnyFn>().mockResolvedValue(undefined)
  const agent = {
    open({ deps }: Parameters<SketchAgent['open']>[0]) {
      const first = opened++ === 0
      const firstUuid = `query-${opened}`
      return {
        firstUuid,
        close,
        async *messages() {
          yield {
            type: 'user',
            isReplay: true,
            uuid: firstUuid,
            parent_tool_use_id: null,
            session_id: 'check',
            message: { role: 'user', content: 'Update the page' },
          } as SDKMessage
          if (first) {
            green = await deps.check('check')
            feedback = await writeReport('check', deps)
          }
          yield {
            type: 'result',
            subtype: 'success',
            num_turns: 1,
            usage: { input_tokens: 0, output_tokens: 0 },
          } as SDKMessage
        },
      } as unknown as ChatQuery
    },
  } as SketchAgent
  const runner = new Runner({
    files,
    lint,
    preview,
    store,
    metrics,
    agent: () => agent,
    questions: new QuestionBroker({ emit() {} }),
    previewOrigin: 'http://localhost',
  })
  vi.mocked(checkPreview)
    .mockResolvedValueOnce({
      ok: true,
      empty: false,
      timedOut: false,
      buildErrors: [],
      runtimeErrors: [],
      consoleErrors: [],
    })
    .mockRejectedValue(new Error('browser unavailable'))
  vi.mocked(sweepPreview)
    .mockReset()
    .mockRejectedValue(new Error('browser unavailable'))
  try {
    await runner.send('check', 'Update the page')
    await runner.idle('check')
    expect(green).toMatchObject({ ok: true })
    expect(feedback).toContain('Preview check failed: browser unavailable')
    expect(store.events('check')).toContainEqual(
      expect.objectContaining({
        type: 'turn_end',
        turn: 1,
        stopReason: 'end_turn',
        previewOk: false,
      }),
    )
    expect(store.events('check').at(-1)).toMatchObject({
      type: 'turn_end',
      previewOk: false,
    })
    expect(metrics.get('check')?.errorsHit).toContain(
      'Preview check failed: browser unavailable',
    )
    expect(close).toHaveBeenCalled()
  } finally {
    await runner.close()
  }
})

test('event completion parses key order and whitespace, never confuses turn 10 with 1, and exposes malformed logs', async () => {
  const dir = chatDir('serialized')
  await mkdir(dir, { recursive: true })
  const file = join(dir, 'events.ndjson')
  await writeFile(file, '{"type":"turn_end","turn":10}\n')
  let completed = false
  const waiting = waitForTurnEnd('serialized', 1).then(() => {
    completed = true
  })
  try {
    await new Promise((resolve) => setTimeout(resolve, 75))
    expect(completed).toBe(false)
  } finally {
    await writeFile(file, '{ "turn": 1, "type": "turn_end" }\n')
    await waiting
  }
  expect(completed).toBe(true)
  await writeFile(file, '{malformed\n')
  await expect(readEvents('serialized')).rejects.toBeInstanceOf(SyntaxError)
})

test('a check with view forwards the option to the preview check', async () => {
  const store = new ChatStore(join(temp, 'chats'))
  store.create({ id: 'view', model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(temp, 'metrics'))
  metrics.record('view', {
    kind: 'created',
    sessionId: 'view',
    model: 'fake',
    at: 0,
  })
  const runner = new Runner({
    files,
    lint,
    preview,
    store,
    metrics,
    agent: () => ({}) as SketchAgent,
    questions: new QuestionBroker({ emit() {} }),
    previewOrigin: 'http://localhost',
  })
  vi.mocked(checkPreview).mockReset().mockResolvedValue({
    ok: true,
    empty: false,
    timedOut: false,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
  })
  try {
    await runner.check('view', { view: true })
    expect(vi.mocked(checkPreview).mock.calls.at(-1)?.[1]).toEqual({
      view: true,
    })
  } finally {
    await runner.close()
  }
})

test('a check with a route forwards it to the preview check', async () => {
  const store = new ChatStore(join(temp, 'chats'))
  store.create({ id: 'route', model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(temp, 'metrics'))
  metrics.record('route', {
    kind: 'created',
    sessionId: 'route',
    model: 'fake',
    at: 0,
  })
  const runner = new Runner({
    files,
    lint,
    preview,
    store,
    metrics,
    agent: () => ({}) as SketchAgent,
    questions: new QuestionBroker({ emit() {} }),
    previewOrigin: 'http://localhost',
  })
  vi.mocked(checkPreview).mockReset().mockResolvedValue({
    ok: true,
    empty: false,
    timedOut: false,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
  })
  try {
    await runner.check('route', { route: '/stock/1' })
    expect(vi.mocked(checkPreview).mock.calls.at(-1)?.[1]).toEqual({
      route: '/stock/1',
    })
  } finally {
    await runner.close()
  }
})

function checkRunner(id: string) {
  const store = new ChatStore(join(temp, 'chats'))
  store.create({ id, model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(temp, 'metrics'))
  metrics.record(id, { kind: 'created', sessionId: id, model: 'fake', at: 0 })
  return new Runner({
    files,
    lint,
    preview,
    store,
    metrics,
    agent: () => ({}) as SketchAgent,
    questions: new QuestionBroker({ emit() {} }),
    previewOrigin: 'http://localhost',
  })
}
const report = (ok: boolean): PreviewReport => ({
  ok,
  empty: false,
  timedOut: false,
  buildErrors: ok ? [] : ['broken'],
  runtimeErrors: [],
  consoleErrors: [],
})

test('checks of one chat run one at a time and the last one to finish is the stored report', async () => {
  const runner = checkRunner('serial')
  const releases: ((r: PreviewReport) => void)[] = []
  let running = 0
  let overlap = 0
  vi.mocked(checkPreview)
    .mockReset()
    .mockImplementation(
      () =>
        new Promise((resolve) => {
          overlap = Math.max(overlap, ++running)
          releases.push((r) => {
            running--
            resolve(r)
          })
        }),
    )
  try {
    const first = runner.check('serial')
    const second = runner.check('serial')
    await vi.waitFor(() => expect(releases).toHaveLength(1))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(releases).toHaveLength(1)
    releases[0]!(report(false))
    await first
    await vi.waitFor(() => expect(releases).toHaveLength(2))
    releases[1]!(report(true))
    await second
    expect(overlap).toBe(1)
    expect(runner.toolDeps().lastReportOf?.('serial')?.ok).toBe(true)
  } finally {
    await runner.close()
  }
})

test('a report that finishes after a later write is returned but not stored', async () => {
  const runner = checkRunner('stale')
  const deps = runner.toolDeps()
  let release!: (r: PreviewReport) => void
  vi.mocked(checkPreview)
    .mockReset()
    .mockResolvedValueOnce(report(true))
    .mockImplementationOnce(() => new Promise((resolve) => (release = resolve)))
  try {
    await runner.check('stale')
    const stale = runner.check('stale')
    await vi.waitFor(() => expect(release).toBeTypeOf('function'))
    deps.wrote?.('stale')
    release(report(false))
    expect((await stale).ok).toBe(false)
    expect(deps.lastReportOf?.('stale')?.ok).toBe(true)
  } finally {
    await runner.close()
  }
})

const sweptReport = (...failing: [string, string][]): PreviewReport => ({
  ...report(failing.length === 0),
  buildErrors: [],
  runtimeErrors: failing.map(([, error]) => error),
  routes: [
    { path: '/stock/list', ok: true, errors: [] },
    ...failing.map(([path, error]) => ({ path, ok: false, errors: [error] })),
  ],
})

async function gateTurn(
  id: string,
  script: (deps: SdkToolsModule.ToolDeps) => Promise<void>,
) {
  const runner = checkRunner(id)
  const store = (
    runner as unknown as { deps: { store: InstanceType<typeof ChatStore> } }
  ).deps.store
  let opened = 0
  const agent = {
    open({ deps }: Parameters<SketchAgent['open']>[0]) {
      const first = opened++ === 0
      const firstUuid = `query-${opened}`
      return {
        firstUuid,
        close: vi.fn<AnyFn>().mockResolvedValue(undefined),
        async *messages() {
          yield {
            type: 'user',
            isReplay: true,
            uuid: firstUuid,
            parent_tool_use_id: null,
            session_id: id,
            message: { role: 'user', content: 'Build it' },
          } as SDKMessage
          if (first) await script(deps)
          yield {
            type: 'result',
            subtype: 'success',
            num_turns: 1,
            usage: { input_tokens: 0, output_tokens: 0 },
          } as SDKMessage
        },
      } as unknown as ChatQuery
    },
  } as SketchAgent
  ;(runner as unknown as { deps: { agent: () => SketchAgent } }).deps.agent =
    () => agent
  await runner.send(id, 'Build it')
  await runner.idle(id)
  return { runner, store }
}

test('a turn that wrote files is swept at the end and cannot end green over a failing route', async () => {
  vi.mocked(checkPreview).mockReset().mockResolvedValue(report(true))
  vi.mocked(sweepPreview)
    .mockReset()
    .mockResolvedValue(sweptReport(['/stock/7', 'detail crashed']))
  const { runner, store } = await gateTurn('gate-red', async (deps) => {
    deps.wrote?.('gate-red')
    await deps.check('gate-red')
  })
  try {
    expect(vi.mocked(sweepPreview)).toHaveBeenCalled()
    const ends = store.events('gate-red').filter((e) => e.type === 'turn_end')
    expect(ends[0]).toMatchObject({
      turn: 1,
      stopReason: 'end_turn',
      previewOk: false,
    })
    const follow = store
      .events('gate-red')
      .find((e) => e.type === 'user' && e.auto)
    expect(follow).toMatchObject({
      text: expect.stringContaining('- /stock/7: detail crashed'),
    })
    expect(follow?.type === 'user' ? follow.text : '').not.toContain(
      '/stock/list',
    )
  } finally {
    await runner.close()
  }
})

test('a sweep the agent ran after its last write is reused; a write after it is swept again', async () => {
  vi.mocked(checkPreview).mockReset().mockResolvedValue(report(true))
  vi.mocked(sweepPreview).mockReset().mockResolvedValue(sweptReport())
  let { runner, store } = await gateTurn('gate-fresh', async (deps) => {
    deps.wrote?.('gate-fresh')
    await deps.check('gate-fresh', { sweep: true })
  })
  try {
    expect(vi.mocked(sweepPreview)).toHaveBeenCalledTimes(1)
    expect(
      store.events('gate-fresh').find((e) => e.type === 'turn_end'),
    ).toMatchObject({
      previewOk: true,
    })
  } finally {
    await runner.close()
  }
  vi.mocked(sweepPreview).mockClear()
  ;({ runner, store } = await gateTurn('gate-stale', async (deps) => {
    deps.wrote?.('gate-stale')
    await deps.check('gate-stale', { sweep: true })
    deps.wrote?.('gate-stale')
  }))
  try {
    expect(vi.mocked(sweepPreview)).toHaveBeenCalledTimes(2)
  } finally {
    await runner.close()
  }
})

test('a turn that wrote nothing and left a green preview runs no sweep', async () => {
  vi.mocked(checkPreview).mockReset().mockResolvedValue(report(true))
  vi.mocked(sweepPreview).mockReset()
  const { runner, store } = await gateTurn('gate-idle', async (deps) => {
    await deps.check('gate-idle')
  })
  try {
    expect(vi.mocked(sweepPreview)).not.toHaveBeenCalled()
    expect(
      store.events('gate-idle').find((e) => e.type === 'turn_end'),
    ).toMatchObject({
      previewOk: true,
    })
  } finally {
    await runner.close()
  }
})
