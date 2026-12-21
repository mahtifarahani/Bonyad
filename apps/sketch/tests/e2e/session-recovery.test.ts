import type * as SdkModule from '../../server/agent/sdk.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'
import type { AddressInfo } from 'node:net'

import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { startFakeModel } from '../../scripts/fake-model.ts'
import { createSketchAgent } from '../../server/agent/agent.ts'
import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import * as snapshots from '../../server/demo-files.ts'
import { readEnv } from '../../server/env.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { demoDir, REPO_ROOT } from '../../server/paths.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'

// Keep SDK transcripts out of the owner's running server state.
const isolated = vi.hoisted(() => ({ config: '' }))
vi.mock('../../server/agent/sdk.ts', async (importOriginal) => {
  const original = await importOriginal<typeof SdkModule>()
  return {
    ...original,
    queryOptions: (o: Parameters<typeof original.queryOptions>[0]) => {
      const options = original.queryOptions(o)
      return {
        ...options,
        env: { ...options.env, CLAUDE_CONFIG_DIR: isolated.config },
      }
    },
  }
})

let root: string,
  fake: Awaited<ReturnType<typeof startFakeModel>>,
  agent: SketchAgent
let store: ChatStore, metrics: MetricsStore, runner: Runner
const ids: string[] = []
let failNext = false
let proxy: ReturnType<typeof createServer>
const questions = new QuestionBroker({ emit() {} })
const createRunner = (chatStore = store) =>
  new Runner({
    store: chatStore,
    metrics,
    questions,
    agent: () => agent,
    previewOrigin: '',
    maxActive: 1,
  })
const create = async () => {
  const { id } = await runner.create()
  ids.push(id)
  return id
}
const ends = (id: string) =>
  store.events(id).filter((e) => e.type === 'turn_end')
function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-recovery-'))
  isolated.config = join(root, 'claude')
  fake = await startFakeModel(e2ePort(6057))
  proxy = createServer(async (req, res) => {
    try {
      const chunks: Buffer[] = []
      for await (const chunk of req) chunks.push(chunk)
      const raw = Buffer.concat(chunks).toString('utf8')
      if (
        failNext &&
        req.url?.split('?')[0] === '/v1/messages' &&
        JSON.parse(raw).tools
      ) {
        res.writeHead(409, { 'content-type': 'application/json' })
        res.end(
          JSON.stringify({
            type: 'error',
            error: { type: 'api_error', message: 'fake one-shot failure' },
          }),
        )
        return
      }
      const response = await fetch(
        new URL(req.url!, fake.url.replace(/\/v1$/, '')),
        {
          method: req.method,
          headers: { 'content-type': 'application/json' },
          ...(raw ? { body: raw } : {}),
        },
      )
      res.writeHead(response.status, {
        'content-type':
          response.headers.get('content-type') ?? 'application/json',
      })
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      console.error('Recovery proxy failed:', error)
      res.writeHead(502).end()
    }
  })
  await new Promise<void>((resolve) => proxy.listen(0, '127.0.0.1', resolve))
  const baseUrl = `http://127.0.0.1:${(proxy.address() as AddressInfo).port}/v1`
  agent = await createSketchAgent({
    env: readEnv({
      AGENT_BASE_URL: baseUrl,
      AGENT_MODEL: 'fake-1',
      AGENT_API_KEY: 'test-key',
    }),
    repoRoot: REPO_ROOT,
  })
  store = new ChatStore(join(root, 'chats'))
  metrics = new MetricsStore(join(root, 'metrics'))
  runner = createRunner()
})
afterAll(async () => {
  await runner?.close()
  for (const id of ids) await runner?.idle(id)
  await agent?.close()
  if (proxy) await new Promise<void>((resolve) => proxy.close(() => resolve()))
  await fake?.close()
  for (const id of ids) await cleanupSession(id)
  if (root) await rm(root, { recursive: true, force: true })
})

test('a send after a failed request succeeds in the same chat', async () => {
  const id = await create()
  failNext = true
  await runner.send(id, 'first request fails')
  await runner.idle(id)
  failNext = false
  expect(ends(id)).toEqual([
    expect.objectContaining({ turn: 1, stopReason: 'error' }),
  ])
  await runner.send(id, 'recover with a plain reply')
  await runner.idle(id)
  expect(ends(id).at(-1)).toMatchObject({ turn: 2, stopReason: 'end_turn' })
})

test('Stop holds queued messages across restart until a new send releases them FIFO', async () => {
  const id = await create()
  const entered = deferred(),
    release = deferred()
  const original = snapshots.snapshotTurn
  const spy = vi
    .spyOn(snapshots, 'snapshotTurn')
    .mockImplementation(async (demo, snapshot) => {
      if (demo === demoDir(id)) {
        entered.resolve()
        await release.promise
      }
      return original(demo, snapshot)
    })
  try {
    await runner.send(id, 'first reply')
    await entered.promise
    expect(await runner.send(id, 'queued before Stop')).toEqual({
      turn: 2,
      steered: false,
    })
    await runner.cancel(id)
    release.resolve()
    await runner.idle(id)
    expect(ends(id)).toEqual([
      expect.objectContaining({ turn: 1, stopReason: 'cancelled' }),
    ])
    expect(store.get(id)).toMatchObject({
      queueHeld: true,
      pendingMessages: [{ text: 'queued before Stop' }],
    })
    expect(store.events(id).at(-1)).toMatchObject({ type: 'waiting', turn: 2 })
    expect(runner.running(id)).toBe(false)
    spy.mockRestore()
    const loaded = new ChatStore(join(root, 'chats'))
    await loaded.load()
    const recovered = createRunner(loaded)
    try {
      await recovered.idle(id)
      expect(loaded.get(id)?.turns).toBe(1)
      expect(await recovered.send(id, 'new send after cancel')).toEqual({
        turn: 3,
        steered: false,
      })
      await recovered.idle(id)
      expect(loaded.events(id).filter((e) => e.type === 'turn_end')).toEqual([
        expect.objectContaining({ turn: 1, stopReason: 'cancelled' }),
        expect.objectContaining({ turn: 2, stopReason: 'end_turn' }),
        expect.objectContaining({ turn: 3, stopReason: 'end_turn' }),
      ])
      expect(
        loaded
          .events(id)
          .filter((e) => e.type === 'user')
          .map((e) => e.text),
      ).toEqual(['first reply', 'queued before Stop', 'new send after cancel'])
      expect(loaded.get(id)?.pendingMessages).toEqual([])
    } finally {
      await recovered.close()
    }
  } finally {
    release.resolve()
    spy.mockRestore()
  }
})

test('a deleted SDK transcript starts a fresh session, keeps files and resumes the replacement', async () => {
  const id = await create()
  await runner.send(id, 'old conversation marker')
  await runner.idle(id)
  const oldSessionId = store.get(id)!.sdkSessionId!
  const files = await readdir(join(isolated.config, 'projects'), {
    recursive: true,
  })
  const transcript = files.find((file) =>
    file.endsWith(`/${oldSessionId}.jsonl`),
  )
  expect(transcript).toBeDefined()
  await rm(join(isolated.config, 'projects', transcript!))
  await writeFile(join(demoDir(id), 'files/kept.txt'), 'current files')
  const before = fake.stepRequests.length
  await runner.send(id, 'continue after lost transcript')
  await runner.idle(id)
  expect(ends(id).at(-1)).toMatchObject({ turn: 2, stopReason: 'end_turn' })
  const replacement = store.get(id)!.sdkSessionId!
  expect(replacement).toBeTruthy()
  expect(replacement).not.toBe(oldSessionId)
  const requests = JSON.stringify(fake.stepRequests.slice(before))
  expect(requests).toContain(
    '[note] the previous conversation is gone; the files in your folder are the current state',
  )
  expect(requests).not.toContain('old conversation marker')
  expect(await readFile(join(demoDir(id), 'files/kept.txt'), 'utf8')).toBe(
    'current files',
  )
  await runner.send(id, 'follow up on replacement')
  await runner.idle(id)
  expect(ends(id).at(-1)).toMatchObject({ turn: 3, stopReason: 'end_turn' })
  expect(store.get(id)?.sdkSessionId).toBe(replacement)
  expect(JSON.stringify(fake.stepRequests.at(-1))).toContain(
    'continue after lost transcript',
  )
})

test(
  'an un-echoed steer during a turn that errors is re-queued as the next message',
  { timeout: 30_000 },
  async () => {
    const id = await create()
    const entered = deferred(),
      release = deferred()
    const open = agent.open.bind(agent)
    const spy = vi.spyOn(agent, 'open').mockImplementation((input) => {
      const query = open(input)
      if (input.chatId === id && input.first === 'one-shot error') {
        const messages = query.messages.bind(query)
        query.messages = async function* () {
          for await (const message of messages()) {
            if (
              message.type === 'system' &&
              message.subtype === 'api_retry' &&
              message.error_status === 409
            ) {
              entered.resolve()
              await release.promise
            }
            yield message as SDKMessage
          }
        }
      }
      return query
    })
    try {
      failNext = true
      await runner.send(id, 'one-shot error')
      await entered.promise
      failNext = false
      expect(await runner.send(id, 'preserve this steer')).toEqual({
        turn: 1,
        steered: true,
      })
      release.resolve()
      await runner.idle(id)
      expect(ends(id)).toEqual([
        expect.objectContaining({ turn: 1, stopReason: 'error' }),
        expect.objectContaining({ turn: 2, stopReason: 'end_turn' }),
      ])
      expect(
        store
          .events(id)
          .filter((e) => e.type === 'user')
          .map((e) => (e.type === 'user' ? [e.text, e.steered] : [])),
      ).toEqual([
        ['one-shot error', false],
        ['preserve this steer', true],
      ])
      expect(JSON.stringify(fake.stepRequests.at(-1))).toContain(
        'preserve this steer',
      )
      expect(store.get(id)?.pendingMessages).toEqual([])
    } finally {
      release.resolve()
      spy.mockRestore()
    }
  },
)
