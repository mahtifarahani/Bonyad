import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk'

import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'

import { startFakeModel } from '../../scripts/fake-model.ts'
import { buildInstructions } from '../../server/agent/instructions.ts'
import { ChatQuery, queryOptions } from '../../server/agent/sdk.ts'
import { readEnv } from '../../server/env.ts'
import { READ_ROOTS, REPO_ROOT } from '../../server/paths.ts'
import { e2ePort } from './ports.ts'

let fake: Awaited<ReturnType<typeof startFakeModel>>
let root: string
const chats: ChatQuery[] = []
beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-sdk-'))
  fake = await startFakeModel(e2ePort(6056))
})
afterEach(async () => {
  await Promise.all(chats.splice(0).map((chat) => chat.close()))
  vi.unstubAllEnvs()
})
afterAll(async () => {
  await fake?.close()
  if (root) await rm(root, { recursive: true, force: true })
})

async function run(first: string) {
  const folder = await mkdtemp(join(root, 'demo-'))
  const config = await mkdtemp(join(root, 'config-'))
  const options = queryOptions({
    env: readEnv({
      AGENT_BASE_URL: fake.url,
      AGENT_API_KEY: 'test-key',
      AGENT_MODEL: 'fake-1',
    }),
    model: {
      id: 'fake-1',
      vision: true,
      contextWindow: 128000,
      maxOutputTokens: 16384,
      efforts: [],
    },
    chatId: randomUUID(),
    demoDir: folder,
    resume: false,
    systemPrompt: buildInstructions({
      vision: true,
      demoDir: folder,
      readRoots: READ_ROOTS.map((path) => resolve(REPO_ROOT, path)),
    }),
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
  })
  options.env = { ...options.env, CLAUDE_CONFIG_DIR: config }
  const chat = new ChatQuery(options, first)
  chats.push(chat)
  const messages: SDKMessage[] = []
  try {
    for await (const message of chat.messages()) {
      messages.push(message)
      if (message.type === 'result') break
    }
  } finally {
    await chat.close()
  }
  return { messages, folder, firstUuid: chat.firstUuid }
}

test('sdk query writes through the built-in Write', async () => {
  const { messages, folder, firstUuid } = await run('BUILD')
  expect(messages).toContainEqual(
    expect.objectContaining({ type: 'user', isReplay: true, uuid: firstUuid }),
  )
  expect(await readFile(join(folder, 'example.tsx'), 'utf8')).toContain(
    'MiniPanel',
  )
  expect(messages).toContainEqual(
    expect.objectContaining({ type: 'result', subtype: 'success' }),
  )
})

test('sdk query is isolated from the host config', async () => {
  const home = join(root, 'host')
  await mkdir(join(home, '.claude'), { recursive: true })
  await writeFile(join(home, '.claude/CLAUDE.md'), 'HOST-LEAK-91')
  await writeFile(
    join(home, '.claude/settings.json'),
    JSON.stringify({
      hooks: {
        SessionStart: [
          { hooks: [{ type: 'command', command: 'echo HOST-LEAK-91' }] },
        ],
      },
    }),
  )
  await writeFile(
    join(home, '.claude.json'),
    JSON.stringify({
      mcpServers: { hostLeak: { command: 'echo', args: ['HOST-LEAK-91'] } },
    }),
  )
  vi.stubEnv('HOME', home)
  const start = fake.requests.length
  const { messages } = await run('plain')
  const requests = fake.requests.slice(start)
  expect(requests.length).toBeGreaterThan(0)
  for (const request of requests) {
    expect(JSON.stringify(request)).not.toContain('HOST-LEAK-91')
    const body = (request as { body: { tools?: { name: string }[] } }).body
    for (const tool of body.tools ?? [])
      expect(['Read', 'Write', 'Edit', 'Glob', 'Grep']).toContain(tool.name)
  }
  const init = messages.find(
    (message) => message.type === 'system' && message.subtype === 'init',
  )
  expect(init).toBeDefined()
  if (init?.type !== 'system' || init.subtype !== 'init')
    throw new Error('Missing SDK init')
  for (const plugin of init.plugins) expect(plugin.path).toBe('builtin')
  expect(init.plugin_errors ?? []).toEqual([])
  expect(init.tools).not.toContain('Skill')
  expect(init.tools).not.toContain('Bash')
  for (const server of init.mcp_servers) expect(server.name).toBe('sketch')
})
