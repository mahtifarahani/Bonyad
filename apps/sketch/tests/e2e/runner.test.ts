import type { SketchAgent } from '../../server/agent/agent.ts'

import { existsSync, readFileSync } from 'node:fs'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { startFakeModel } from '../../scripts/fake-model.ts'
import { createSketchAgent } from '../../server/agent/agent.ts'
import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { readEnv } from '../../server/env.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import {
  chatDir,
  CLAUDE_DIR,
  demoDir,
  REPO_ROOT,
  SCAFFOLD_DIR,
  snapshotDir,
  STATE_DIR,
} from '../../server/paths.ts'
import { closeBrowser } from '../../server/preview/browser.ts'
import { startPreviewServer } from '../../server/preview/server.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'

let agent: SketchAgent,
  runner: Runner,
  store: ChatStore,
  metrics: MetricsStore,
  questions: QuestionBroker
let fake: Awaited<ReturnType<typeof startFakeModel>>,
  preview: Awaited<ReturnType<typeof startPreviewServer>>,
  temp: string
const ids: string[] = []
const create = async () => {
  const s = await runner.create()
  ids.push(s.id)
  return s.id
}
// The scaffold panel with one page at '/', files/EmptyPage.tsx: the file most tests rewrite.
async function ready(id: string) {
  await cp(join(SCAFFOLD_DIR, 'example.tsx'), join(demoDir(id), 'example.tsx'))
  await writeFile(
    join(demoDir(id), 'files/EmptyPage.tsx'),
    'export function EmptyPage() { return <div>Ready</div>; }',
  )
  await writeFile(
    join(demoDir(id), 'files/routes.tsx'),
    `import type { AnyRoute } from '@tanstack/react-router';
import { createRoute } from '@tanstack/react-router';
import { panelRoute } from '../../../preview/mini-panel';
import { EmptyPage } from './EmptyPage';

export const routes: AnyRoute[] = [
  createRoute({ getParentRoute: () => panelRoute, path: '/', staticData: { title: 'صفحه' }, component: EmptyPage }),
];
`,
  )
}
async function event(id: string, type: string) {
  await expect
    .poll(() => store.events(id).some((e) => e.type === type), {
      timeout: 30_000,
    })
    .toBe(true)
}
beforeAll(async () => {
  temp = await mkdtemp(join(tmpdir(), 'sketch-runner-'))
  store = new ChatStore(join(temp, 'chats'))
  await store.load()
  metrics = new MetricsStore(join(temp, 'metrics'))
  await metrics.load()
  questions = new QuestionBroker({
    emit: (id, body) => {
      store.append(id, body)
    },
  })
  fake = await startFakeModel(e2ePort(6050))
  preview = await startPreviewServer(e2ePort(6041), {
    cacheDir: join(STATE_DIR, 'vite-runner'),
  })
  agent = await createSketchAgent({
    env: readEnv({
      AGENT_BASE_URL: fake.url,
      AGENT_MODEL: 'fake-1',
      AGENT_API_KEY: 'fake-token',
    }),
    repoRoot: REPO_ROOT,
  })
  runner = new Runner({
    store,
    metrics,
    questions,
    agent: () => agent,
    previewOrigin: preview.origin,
  })
})
afterAll(async () => {
  for (const id of ids) {
    await runner?.cancel(id)
    await runner?.idle(id)
  }
  await agent?.close()
  await closeBrowser()
  await preview?.close()
  await fake?.close()
  for (const id of ids)
    for (const path of [
      demoDir(id),
      chatDir(id),
      join(snapshotDir(id, 1), '..'),
    ])
      await rm(path, { recursive: true, force: true })
  for (const id of ids) await cleanupSession(id)
  if (temp) await rm(temp, { recursive: true, force: true })
})
test('BUILD then CHANGE produces two green turns with snapshots and metrics', async () => {
  const id = await create()
  const before = fake.stepRequests.length
  await runner.send(id, 'BUILD a coupon list')
  await runner.idle(id)
  expect(await runner.check(id)).toMatchObject({ ok: true })
  const afterBuild = fake.stepRequests.length
  await runner.send(id, 'CHANGE the title')
  await runner.idle(id)
  expect(readFileSync(join(demoDir(id), 'files/routes.tsx'), 'utf8')).toContain(
    'کدهای تخفیف',
  )
  expect(existsSync(snapshotDir(id, 1))).toBe(true)
  expect(existsSync(snapshotDir(id, 2))).toBe(true)
  const m = metrics.get(id)!
  expect(m.turns).toHaveLength(2)
  expect(m.turns.map((t) => t.steps)).toEqual([
    afterBuild - before,
    fake.stepRequests.length - afterBuild,
  ])
  expect(m.turns.every((t) => t.cost === null)).toBe(true)
  expect(m.cliVersion).toBeTypeOf('string')
  expect(m.timeToFirstPreviewMs).not.toBeNull()
  expect(m.turns[0]!.toolCalls.Write).toBeGreaterThan(5)
  expect(m.turns[0]!.inputTokens).toBeGreaterThan(0)
  expect(
    store
      .events(id)
      .filter((e) => e.type === 'turn_end')
      .every((e) => e.previewOk === true),
  ).toBe(true)
})
test('auto follow-up after a broken end_turn', async () => {
  const id = await create()
  await runner.send(id, 'BREAK')
  await runner.idle(id)
  expect(
    store.events(id).filter((e) => e.type === 'user' && e.auto),
  ).toHaveLength(1)
  expect(
    store
      .events(id)
      .filter((e) => e.type === 'turn_end')
      .at(-1),
  ).toMatchObject({ previewOk: true })
  expect(metrics.get(id)!.userMessages).toBe(1)
})
test('a turn that ends before its plan is finished continues once', async () => {
  const id = await create()
  await runner.send(id, 'UNFINISHED')
  await runner.idle(id)
  const auto = store.events(id).filter((e) => e.type === 'user' && e.auto)
  expect(auto).toEqual([
    expect.objectContaining({
      text: expect.stringContaining('files/second.ts (1 of 2 written)'),
    }),
  ])
  expect(existsSync(join(demoDir(id), 'files/second.ts'))).toBe(true)
})
test('steer joins the running model turn without waiting', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'SLOW')
  await event(id, 'tool_end')
  expect(await promptly(runner.send(id, 'and make it blue'))).toEqual({
    turn: 1,
    steered: true,
  })
  await runner.idle(id)
  expect(runner.summary(id).turns).toBe(1)
  expect(JSON.stringify(fake.requests.at(-1))).toContain('and make it blue')
  expect(
    store.events(id).filter((e) => e.type === 'user' && e.steered),
  ).toEqual([expect.objectContaining({ turn: 1, text: 'and make it blue' })])
  expect(metrics.get(id)!.userMessages).toBe(2)
})
test('cancel ends with cancelled and still snapshots', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'SLOW')
  await event(id, 'tool_end')
  await runner.cancel(id)
  await runner.idle(id)
  expect(store.events(id).at(-1)).toMatchObject({
    type: 'turn_end',
    stopReason: 'cancelled',
  })
  expect(existsSync(snapshotDir(id, 1))).toBe(true)
})
test('send during ASK steers promptly and leaves the question answerable', async () => {
  const id = await create()
  await runner.send(id, 'ASK')
  await event(id, 'question')
  const q = store.events(id).find((e) => e.type === 'question')!
  expect(runner.running(id)).toBe(true)
  if (q.type !== 'question') throw new Error('missing question')
  expect(await promptly(runner.send(id, 'keep the question open'))).toEqual({
    turn: 1,
    steered: true,
  })
  expect(store.events(id).some((e) => e.type === 'question_resolved')).toBe(
    false,
  )
  expect(questions.answer(id, q.qid, { '0': 'الف' })).toBe(true)
  await runner.idle(id)
  expect(
    store
      .events(id)
      .filter((e) => e.type === 'text')
      .map((e) => e.delta)
      .join(''),
  ).toContain('الف')
  expect(runner.summary(id).turns).toBe(1)
  expect(metrics.get(id)!.userMessages).toBe(2)
  expect(JSON.stringify(fake.requests.at(-1))).toContain(
    'keep the question open',
  )
})
test('a 500 ends the turn with error', async () => {
  const id = await create()
  await runner.send(id, 'FAIL')
  await runner.idle(id)
  expect(store.events(id).at(-1)).toMatchObject({
    type: 'turn_end',
    stopReason: 'error',
  })
})
test('restore brings back turn 1 and notes it in the next prompt', async () => {
  const id = ids[0]!
  await runner.restore(id, 1)
  expect(readFileSync(join(demoDir(id), 'files/routes.tsx'), 'utf8')).toContain(
    'کوپن‌ها',
  )
  expect(store.events(id).at(-1)).toMatchObject({ type: 'restored', turn: 1 })
  await runner.send(id, 'continue')
  await runner.idle(id)
  expect(JSON.stringify(fake.requests.at(-1))).toContain(
    '[note] restored to turn 1; continue from these files',
  )
})
test('restore and approve while running are busy', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'SLOW')
  await expect(runner.restore(id, 1)).rejects.toMatchObject({ code: 'busy' })
  await expect(runner.approve(id)).rejects.toMatchObject({ code: 'busy' })
  await runner.cancel(id)
  await runner.idle(id)
})
test('approve writes summary.md and clears on the next message', async () => {
  const id = ids[0]!
  // Restore rewrites watched files; wait for Vite's navigation before capturing approval.
  await expect
    .poll(() => runner.check(id), { timeout: 30_000 })
    .toMatchObject({ ok: true })
  const { summaryPath } = await runner.approve(id)
  expect(readFileSync(summaryPath, 'utf8')).toContain('## Mock endpoints')
  expect(readFileSync(summaryPath, 'utf8')).toContain('listCoupons')
  expect(metrics.get(id)!.approvedAt).not.toBeNull()
  await runner.send(id, 'continue')
  await runner.idle(id)
  expect(runner.summary(id).approvedAt).toBeNull()
  expect(store.events(id).some((e) => e.type === 'unapproved')).toBe(true)
})

async function promptly<T>(sending: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      sending,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('send blocked for 500 ms')),
          500,
        )
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}
function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}
async function finalCheckBarrier(id: string, ok = false) {
  // A new demo is green; deliberately break its entry to seed a failing preview.
  await writeFile(
    join(demoDir(id), 'example.tsx'),
    'export default () => <div>',
  )
  await runner.check(id)
  const entered = deferred(),
    release = deferred()
  const original = runner.check.bind(runner)
  const spy = vi.spyOn(runner, 'check').mockImplementation(async (chat) => {
    if (chat !== id) return original(chat)
    entered.resolve()
    await release.promise
    return {
      ok,
      empty: !ok,
      timedOut: false,
      buildErrors: [],
      runtimeErrors: [],
      consoleErrors: [],
    }
  })
  await runner.send(id, 'plain reply')
  await entered.promise
  return { release, spy }
}
test('late send has its own events, snapshot and metrics', async () => {
  const id = await create()
  const { release, spy } = await finalCheckBarrier(id)
  try {
    expect(await promptly(runner.send(id, 'late message'))).toEqual({
      turn: 2,
      steered: false,
    })
    expect(runner.summary(id).turns).toBe(1)
    await ready(id)
    spy.mockRestore()
    release.resolve()
    await runner.idle(id)
    const events = store.events(id)
    expect(events.filter((e) => e.type === 'user' && e.auto)).toHaveLength(0)
    expect(metrics.get(id)!.userMessages).toBe(2)
    expect(
      events.filter((e) => e.type === 'user' && e.text === 'late message'),
    ).toEqual([expect.objectContaining({ turn: 2, steered: false })])
    for (const turn of [1, 2]) {
      expect(
        events.filter((e) => e.type === 'turn_start' && e.turn === turn),
      ).toHaveLength(1)
      expect(
        events.filter((e) => e.type === 'turn_end' && e.turn === turn),
      ).toHaveLength(1)
      expect(existsSync(snapshotDir(id, turn))).toBe(true)
      expect(
        metrics.get(id)!.turns.find((t) => t.turn === turn)?.endedAt,
      ).toEqual(expect.any(Number))
    }
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})
test('multiple finalizing sends reserve consecutive observed turns', async () => {
  const id = await create()
  const { release, spy } = await finalCheckBarrier(id, true)
  try {
    expect(await promptly(runner.send(id, 'queued first'))).toEqual({
      turn: 2,
      steered: false,
    })
    expect(await promptly(runner.send(id, 'queued second'))).toEqual({
      turn: 3,
      steered: false,
    })
    release.resolve()
    await runner.idle(id)
    const events = store.events(id)
    expect(
      events.filter((e) => e.type === 'turn_end').map((e) => e.turn),
    ).toEqual([1, 2, 3])
    expect(events.filter((e) => e.type === 'user').map((e) => e.text)).toEqual([
      'plain reply',
      'queued first',
      'queued second',
    ])
    expect(metrics.get(id)!.userMessages).toBe(3)
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})
test('a send during finalizing queues an observed turn promptly', async () => {
  const id = await create()
  const { release, spy } = await finalCheckBarrier(id, true)
  try {
    expect(await promptly(runner.send(id, 'fallback message'))).toEqual({
      turn: 2,
      steered: false,
    })
    release.resolve()
    await runner.idle(id)
    expect(store.events(id).filter((e) => e.type === 'turn_end')).toHaveLength(
      2,
    )
    expect(existsSync(snapshotDir(id, 2))).toBe(true)
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})
test('cancel during finalization suppresses the auto follow-up', async () => {
  const id = await create()
  const { release, spy } = await finalCheckBarrier(id)
  try {
    await runner.cancel(id)
    release.resolve()
    await runner.idle(id)
    expect(
      store.events(id).filter((e) => e.type === 'user' && e.auto),
    ).toHaveLength(0)
    expect(store.events(id).at(-1)).toMatchObject({
      type: 'turn_end',
      stopReason: 'cancelled',
    })
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})
test('cancel stops an auto follow-up that has already started', async () => {
  const id = await create()
  await runner.send(id, 'BREAK SLOW_RECOVERY')
  await expect
    .poll(() => store.events(id).some((e) => e.type === 'user' && e.auto), {
      timeout: 30_000,
    })
    .toBe(true)
  await runner.cancel(id)
  await runner.idle(id)
  expect(store.events(id).filter((e) => e.type === 'turn_end')).toHaveLength(2)
  expect(store.events(id).at(-1)).toMatchObject({ stopReason: 'cancelled' })
})
test('restore reserves the chat before asynchronous file work', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'plain reply')
  await runner.idle(id)
  const restoration = runner.restore(id, 1)
  const sending = runner.send(id, 'racing restore')
  await expect(sending).rejects.toMatchObject({ code: 'busy' })
  await restoration
  await runner.send(id, 'after restore')
  await runner.idle(id)
  expect(JSON.stringify(fake.requests.at(-1))).toContain(
    '[note] restored to turn 1',
  )
})
test('approve reserves the chat and records a resolvable screenshot', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'plain reply')
  await runner.idle(id)
  expect(await runner.check(id)).toMatchObject({ ok: true })
  const approval = runner.approve(id)
  await expect(runner.send(id, 'racing approval')).rejects.toMatchObject({
    code: 'busy',
  })
  const { summaryPath } = await approval
  const screenshot = readFileSync(summaryPath, 'utf8')
    .split('## Screenshot\n\n')[1]!
    .trim()
  expect(existsSync(resolve(dirname(summaryPath), screenshot))).toBe(true)
  await runner.send(id, 'after approval')
  await runner.idle(id)
  expect(runner.summary(id).approvedAt).toBeNull()
})
test('a 500 with another chat waiting cancels only the failed chat', async () => {
  const waiting = await create(),
    failed = await create()
  await runner.send(waiting, 'ASK')
  await event(waiting, 'question')
  try {
    await runner.send(failed, 'FAIL')
    await expect
      .poll(() => runner.running(failed), { timeout: 5000 })
      .toBe(false)
    expect(store.events(failed).filter((e) => e.type === 'turn_end')).toEqual([
      expect.objectContaining({ stopReason: 'error' }),
    ])
    expect(runner.running(waiting)).toBe(true)
    expect(
      store.events(waiting).filter((e) => e.type === 'turn_end'),
    ).toHaveLength(0)
  } finally {
    await runner.cancel(failed)
    await runner.cancel(waiting)
    await runner.idle(failed)
    await runner.idle(waiting)
  }
})
test('restart finalizes incomplete persisted turns once and preserves existing snapshots', async () => {
  const id = await create()
  await runner.send(id, 'ASK')
  await event(id, 'question')
  const preserved = await create()
  await runner.send(preserved, 'ASK')
  await event(preserved, 'question')
  const restart = join(temp, 'restart')
  await cp(join(temp, 'chats'), join(restart, 'chats'), { recursive: true })
  await cp(join(temp, 'metrics'), join(restart, 'metrics'), { recursive: true })
  await runner.cancel(id)
  await runner.idle(id)
  await runner.cancel(preserved)
  await runner.idle(preserved)
  await writeFile(join(snapshotDir(preserved, 1), 'sentinel'), 'keep')
  await rm(snapshotDir(id, 1), { recursive: true, force: true })
  const recoveredStore = new ChatStore(join(restart, 'chats'))
  const recoveredMetrics = new MetricsStore(join(restart, 'metrics'))
  await recoveredStore.load()
  await recoveredMetrics.load()
  const recovered = new Runner({
    store: recoveredStore,
    metrics: recoveredMetrics,
    questions,
    agent: () => agent,
    previewOrigin: preview.origin,
  })
  await recovered.idle(id)
  await recovered.idle(preserved)
  expect(
    readFileSync(join(snapshotDir(preserved, 1), 'sentinel'), 'utf8'),
  ).toBe('keep')
  expect(
    recoveredStore.events(preserved).filter((e) => e.type === 'turn_end'),
  ).toEqual([
    expect.objectContaining({ stopReason: 'interrupted', previewOk: null }),
  ])
  expect(recovered.summary(id)).toMatchObject({ running: false, turns: 1 })
  expect(
    recoveredStore.events(id).filter((e) => e.type === 'turn_end'),
  ).toEqual([
    expect.objectContaining({ stopReason: 'interrupted', previewOk: null }),
  ])
  expect(recoveredMetrics.get(id)!.turns[0]).toMatchObject({
    stopReason: 'interrupted',
    endedAt: expect.any(Number),
  })
  expect(existsSync(snapshotDir(id, 1))).toBe(true)
  await writeFile(join(snapshotDir(id, 1), 'sentinel'), 'keep')
  const again = new Runner({
    store: recoveredStore,
    metrics: recoveredMetrics,
    questions,
    agent: () => agent,
    previewOrigin: preview.origin,
  })
  await again.idle(id)
  expect(
    recoveredStore.events(id).filter((e) => e.type === 'turn_end'),
  ).toHaveLength(1)
  expect(readFileSync(join(snapshotDir(id, 1), 'sentinel'), 'utf8')).toBe(
    'keep',
  )
})

test('first text boundary observes late steer turns in three independent chats', async () => {
  for (let n = 0; n < 3; n++) {
    const id = await create()
    const before = fake.stepRequests.length
    let sending: Promise<{ turn: number; steered: boolean }> | undefined
    const unsubscribe = store.subscribe(id, (e) => {
      if (e.type === 'text' && !sending)
        sending = runner.send(id, `boundary ${n}`)
    })
    try {
      await runner.send(id, 'plain')
      await event(id, 'text')
      const accepted = await promptly(sending!)
      await runner.idle(id)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      expect.soft(accepted).toEqual({ turn: 1, steered: true })
      expect.soft(fake.stepRequests.length - before).toBe(2)
      expect
        .soft(runner.summary(id))
        .toMatchObject({ turns: 1, running: false })
      expect
        .soft(
          store
            .events(id)
            .filter((e) => e.type === 'turn_end')
            .map((e) => e.turn),
        )
        .toEqual([1])
      expect
        .soft(
          store
            .events(id)
            .filter((e) => e.type === 'user' && e.text === `boundary ${n}`),
        )
        .toEqual([expect.objectContaining({ turn: 1, steered: true })])
      expect.soft(metrics.get(id)!.turns.map((t) => t.steps)).toEqual([2])
      expect.soft(existsSync(snapshotDir(id, 1))).toBe(true)
      expect
        .soft(
          store
            .events(id)
            .filter((e) => e.type === 'turn_start')
            .map((e) => e.turn),
        )
        .toEqual([1])
      expect
        .soft(metrics.get(id)!.turns.every((t) => t.endedAt !== null))
        .toBe(true)
    } finally {
      unsubscribe()
    }
  }
})

test.each(['restart', 'shutdown grace expiry'])(
  'accepted finalizing input survives %s and drains after interrupted recovery',
  async (mode) => {
    const id = await create()
    const { release, spy } = await finalCheckBarrier(id, true)
    let recoveredAgent: SketchAgent | undefined
    try {
      const text = `queued before ${mode}`
      expect(await promptly(runner.send(id, text))).toEqual({
        turn: 2,
        steered: false,
      })
      expect(
        JSON.parse(readFileSync(join(temp, 'chats', id, 'meta.json'), 'utf8'))
          .pendingMessages,
      ).toEqual([{ text }])
      // Shutdown cancellation does not create the persistent user-Stop queue hold.
      let idleAfterCancel = 'timeout'
      if (mode === 'shutdown grace expiry') {
        await runner.cancel(id, false)
        const completion = runner.idle(id).then(() => 'idle')
        idleAfterCancel = await Promise.race([
          completion,
          new Promise<string>((resolve) =>
            setTimeout(() => resolve('timeout'), 20),
          ),
        ])
      }
      expect(idleAfterCancel).toBe('timeout')
      const restart = join(temp, `queue-${mode.replaceAll(' ', '-')}`)
      await cp(join(temp, 'chats'), join(restart, 'chats'), { recursive: true })
      await cp(join(temp, 'metrics'), join(restart, 'metrics'), {
        recursive: true,
      })
      await cp(CLAUDE_DIR, join(restart, 'claude'), { recursive: true })
      const recoveredStore = new ChatStore(join(restart, 'chats'))
      const recoveredMetrics = new MetricsStore(join(restart, 'metrics'))
      await recoveredStore.load()
      await recoveredMetrics.load()
      expect(recoveredStore.get(id)!.pendingMessages).toEqual([{ text }])
      recoveredAgent = await createSketchAgent({
        env: readEnv({
          AGENT_BASE_URL: fake.url,
          AGENT_MODEL: 'fake-1',
          AGENT_API_KEY: 'fake-token',
        }),
        repoRoot: REPO_ROOT,
      })
      const recovered = new Runner({
        store: recoveredStore,
        metrics: recoveredMetrics,
        questions,
        agent: () => recoveredAgent!,
        previewOrigin: preview.origin,
      })
      await recovered.idle(id)
      expect(
        recoveredStore.events(id).filter((e) => e.type === 'turn_end'),
      ).toEqual([
        expect.objectContaining({ turn: 1, stopReason: 'interrupted' }),
        expect.objectContaining({ turn: 2, stopReason: 'end_turn' }),
      ])
      expect(
        recoveredStore
          .events(id)
          .filter((e) => e.type === 'user' && e.text === text),
      ).toEqual([expect.objectContaining({ turn: 2, steered: false })])
      expect(JSON.stringify(fake.requests.at(-1))).toContain(text)
      expect(recoveredStore.get(id)!.pendingMessages).toEqual([])
      expect(recoveredMetrics.get(id)!.turns[1]!.endedAt).toEqual(
        expect.any(Number),
      )
      expect(existsSync(snapshotDir(id, 2))).toBe(true)
    } finally {
      await recoveredAgent?.close()
      release.resolve()
      spy.mockRestore()
      await runner.idle(id)
    }
  },
)

test('late-steer writes wait for the previous final check and snapshot', async () => {
  const id = await create()
  await ready(id)
  await writeFile(
    join(demoDir(id), 'files/EmptyPage.tsx'),
    'export function EmptyPage() { return <div>Turn one</div>; }',
  )
  // Seed a failed report so finalization includes a controlled asynchronous check.
  await writeFile(
    join(demoDir(id), 'files/EmptyPage.tsx'),
    'export function EmptyPage() { return <div>',
  )
  await runner.check(id)
  const entered = deferred(),
    release = deferred()
  const original = runner.check.bind(runner)
  const spy = vi.spyOn(runner, 'check').mockImplementation(async (chat) => {
    if (chat === id && !existsSync(snapshotDir(id, 2))) {
      entered.resolve()
      await release.promise
    }
    return original(chat)
  })
  let sending: Promise<unknown> | undefined

  try {
    await runner.send(id, 'plain')
    await entered.promise
    sending = runner.send(id, 'WRITE_SECOND')
    await sending
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(
      readFileSync(join(demoDir(id), 'files/EmptyPage.tsx'), 'utf8'),
    ).not.toContain('Turn two')
    release.resolve()
    spy.mockRestore()
    await runner.idle(id)
    expect(
      readFileSync(join(snapshotDir(id, 1), 'files/EmptyPage.tsx'), 'utf8'),
    ).not.toContain('Turn two')
    expect(
      readFileSync(join(snapshotDir(id, 2), 'files/EmptyPage.tsx'), 'utf8'),
    ).toContain('Turn two')
    expect(store.events(id).filter((e) => e.type === 'tool_start')).toEqual([
      expect.objectContaining({ turn: 2, name: 'Write' }),
    ])
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})

test('approval after restore uses that version final text', async () => {
  const id = await create()
  await ready(id)
  await runner.send(id, 'plain')
  await runner.idle(id)
  // Narration is separated from final text by a tool event in the durable log.
  store.append(id, {
    type: 'tool_end',
    turn: 1,
    callId: 'narration-boundary',
    name: 'check_preview',
    isError: false,
    content: '',
    durationMs: 0,
  })
  store.append(id, { type: 'text', turn: 1, delta: 'Final version one.' })
  await runner.send(id, 'CHANGE_TEXT')
  await runner.idle(id)
  await runner.restore(id, 1)
  expect(store.get(id)?.restoredTurn).toBe(1)
  const { summaryPath } = await runner.approve(id)
  const summary = readFileSync(summaryPath, 'utf8')
  expect(summary).toContain('Final version one.')
  expect(summary).not.toContain('Version two.')
  expect(summary).not.toContain('باشه.')
  await runner.send(id, 'plain')
  await runner.idle(id)
  expect(store.get(id)?.restoredTurn).toBeNull()
})

test('a Write outside the demo is denied and the model sees why', async () => {
  await rm('/tmp/outside.txt', { force: true })
  const id = await create(),
    before = fake.stepRequests.length
  await runner.send(id, 'ESCAPE')
  await runner.idle(id)
  expect(existsSync('/tmp/outside.txt')).toBe(false)
  const requests = fake.stepRequests.slice(before)
  expect(requests.length).toBeGreaterThanOrEqual(2)
  expect(JSON.stringify(requests[1])).toContain(
    'path is outside the readable folders: /tmp/outside.txt',
  )
  expect(JSON.stringify(requests[1])).toContain('tool_result')
})
test('a Write returns the preview report to the model', async () => {
  const id = await create(),
    before = fake.stepRequests.length
  await ready(id)
  await runner.send(id, 'WRITE_SECOND')
  await runner.idle(id)
  expect(JSON.stringify(fake.stepRequests.slice(before)[1])).toContain(
    'preview: OK, no errors.',
  )
})
test('steer is one sketch turn', async () => {
  const id = await create(),
    before = fake.stepRequests.length
  const unsubscribe = store.subscribe(id, (e) => {
    if (e.type === 'tool_end' && e.turn === 1) {
      unsubscribe()
      void runner.send(id, 'CHANGE_TEXT')
    }
  })
  await runner.send(id, 'BUILD')
  await runner.idle(id)
  unsubscribe()
  expect(store.events(id).filter((e) => e.type === 'turn_end')).toHaveLength(1)
  expect(
    store.events(id).filter((e) => e.type === 'user' && e.steered),
  ).toHaveLength(1)
  expect(metrics.get(id)?.turns[0]?.steps).toBe(
    fake.stepRequests.length - before,
  )
  expect(metrics.get(id)?.turns[0]?.cost).toBeNull()
})
test('a queued message after restart resumes the sdk session', async () => {
  const id = await create()
  await runner.send(id, 'remember first prompt')
  await runner.idle(id)
  const restarted = join(temp, 'resume-test')
  await cp(join(temp, 'chats'), join(restarted, 'chats'), { recursive: true })
  await cp(join(temp, 'metrics'), join(restarted, 'metrics'), {
    recursive: true,
  })
  await cp(CLAUDE_DIR, join(restarted, 'claude'), { recursive: true })
  const loaded = new ChatStore(join(restarted, 'chats'))
  await loaded.load()
  loaded.update(id, { pendingMessages: [{ text: 'queued after restart' }] })
  const recovered = new Runner({
    store: loaded,
    metrics,
    questions,
    agent: () => agent,
    previewOrigin: preview.origin,
  })
  await recovered.idle(id)
  expect(JSON.stringify(fake.stepRequests.at(-1))).toContain(
    'remember first prompt',
  )
  expect(JSON.stringify(fake.stepRequests.at(-1))).toContain(
    'queued after restart',
  )
  expect(loaded.events(id).filter((e) => e.type === 'turn_end')).toHaveLength(2)
  await recovered.close()
})

test('ICONS reports an unknown Tabler icon to the next model request', async () => {
  const id = await create(),
    before = fake.stepRequests.length
  await ready(id)
  await runner.send(id, 'ICONS')
  await runner.idle(id)
  const next = JSON.stringify(fake.stepRequests.slice(before)[1])
  expect(next).toContain('tool_result')
  expect(next).toContain(
    "icons: files/EmptyPage.tsx: 'IconEditOutlined' is not in @tabler/icons-react",
  )
})
