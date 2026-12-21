import type { AnyFn } from '../mock-types.ts'
import type { Options, SDKUserMessage } from '@anthropic-ai/claude-agent-sdk'

import { afterEach, expect, test, vi } from 'vitest'

import { ChatQuery, queryOptions, sdkEnv } from '../../server/agent/sdk.ts'
import { readEnv } from '../../server/env.ts'

const stub = vi.hoisted(() => ({ query: vi.fn<AnyFn>() }))
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({ query: stub.query }))

const env = readEnv({
  AGENT_BASE_URL: 'http://h:1/v1/',
  AGENT_API_KEY: 'test-key',
  AGENT_MODEL: 'fake-1',
})
const model = {
  id: 'fake-1',
  vision: true,
  contextWindow: 10000,
  maxOutputTokens: 2000,
  efforts: [],
}
const options = (effort?: 'high') =>
  queryOptions({
    effort,
    env,
    model,
    chatId: 'chat',
    demoDir: '/tmp/demo',
    resume: false,
    systemPrompt: 'plain',
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
  })
afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

test('env is built only from PATH, HOME and the sketch variables', () => {
  vi.stubEnv('SECRET_X', 'secret')
  vi.stubEnv('ANTHROPIC_API_KEY', 'host-key')
  const actual = sdkEnv(env, model)
  expect(actual).not.toHaveProperty('SECRET_X')
  expect(actual).not.toHaveProperty('ANTHROPIC_API_KEY')
  expect(actual).toMatchObject({
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    ANTHROPIC_BASE_URL: 'http://h:1',
    ANTHROPIC_AUTH_TOKEN: 'test-key',
    CLAUDE_CODE_MAX_CONTEXT_TOKENS: '10000',
    CLAUDE_CODE_MAX_OUTPUT_TOKENS: '2000',
    CLAUDE_CODE_MAX_RETRIES: '3',
    CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS: '1',
    CLAUDE_CODE_ATTRIBUTION_HEADER: '0',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    DISABLE_TELEMETRY: '1',
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
  })
  for (const key of [
    'ANTHROPIC_MODEL',
    'ANTHROPIC_DEFAULT_HAIKU_MODEL',
    'ANTHROPIC_DEFAULT_SONNET_MODEL',
    'ANTHROPIC_DEFAULT_OPUS_MODEL',
  ])
    expect(actual[key]).toBe(model.id)
  expect(actual.CLAUDE_CONFIG_DIR).toMatch(/\.sketch\/claude$/)
})

test('priority request body is enabled by default and has an explicit off switch', () => {
  vi.stubEnv('CLAUDE_CODE_EXTRA_BODY', '{"untrusted":true}')
  expect(JSON.parse(sdkEnv(env, model).CLAUDE_CODE_EXTRA_BODY)).toEqual({
    service_tier: 'priority',
  })
  const disabled = readEnv({
    AGENT_BASE_URL: 'http://h:1/v1',
    AGENT_MODEL: 'fake-1',
    SKETCH_FAST: '0',
  })
  expect(sdkEnv(disabled, model)).not.toHaveProperty('CLAUDE_CODE_EXTRA_BODY')
  expect(
    readEnv({
      AGENT_BASE_URL: 'http://h:1',
      AGENT_MODEL: 'fake-1',
      SKETCH_FAST: '1',
    }).fast,
  ).toBe(true)
})

test('options isolate and pin the session', () => {
  expect(options()).toMatchObject({
    settingSources: [],
    strictMcpConfig: true,
    maxTurns: 48,
    includePartialMessages: true,
    cwd: '/tmp/demo',
    systemPrompt: 'plain',
    sessionId: 'chat',
    tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep'],
    extraArgs: { 'replay-user-messages': null },
  })
  expect(options().title).toBeTruthy()
  expect(options().resume).toBeUndefined()
  for (const tool of [
    'Bash',
    'WebFetch',
    'WebSearch',
    'Agent',
    'Task',
    'NotebookEdit',
    'TodoWrite',
    'AskUserQuestion',
    'ExitPlanMode',
  ])
    expect(options().disallowedTools).toContain(tool)
  const resumed = queryOptions({
    env,
    model,
    chatId: 'chat',
    demoDir: '/tmp/demo',
    resume: true,
    systemPrompt: 'plain',
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
  })
  expect(resumed.resume).toBe('chat')
  expect(resumed.sessionId).toBeUndefined()
})

test('ChatQuery keeps its input open until close and stamps unique uuids', async () => {
  let input!: AsyncIterator<SDKUserMessage>
  const close = vi.fn<AnyFn>()
  stub.query.mockImplementation(({ prompt }) => {
    input = prompt[Symbol.asyncIterator]()
    return { close, interrupt: async () => {} }
  })
  const chat = new ChatQuery(options(), 'first')
  expect((await input.next()).value).toMatchObject({
    uuid: chat.firstUuid,
    message: { role: 'user', content: 'first' },
  })
  const uuid = chat.push('next')
  expect(uuid).not.toBe(chat.firstUuid)
  expect((await input.next()).value.uuid).toBe(uuid)
  let settled = false
  const pending = input.next().then((result) => {
    settled = true
    return result
  })
  await Promise.resolve()
  expect(settled).toBe(false)
  await chat.close()
  expect((await pending).done).toBe(true)
  expect(chat.closed).toBe(true)
  expect(close).toHaveBeenCalledOnce()
  expect(() => chat.push('late')).toThrow('Chat query is closed')
})

test('interrupt is bounded and always closes the query', async () => {
  const close = vi.fn<AnyFn>()
  stub.query.mockReturnValue({ close, interrupt: () => new Promise(() => {}) })
  const abortController = new AbortController()
  const chat = new ChatQuery(
    { ...options(), abortController } as Options,
    'first',
  )
  await chat.interrupt(10)
  expect(close).toHaveBeenCalledOnce()
  expect(abortController.signal.aborted).toBe(true)
})

test('plugins and Skill are absent', () => {
  const actual = options()
  expect(actual).not.toHaveProperty('plugins')
  expect(actual).not.toHaveProperty('settings')
  expect(actual.tools).not.toContain('Skill')
  expect(actual.allowedTools).not.toContain('Skill')
})

test('resume uses the stored SDK session id rather than the chat id', () => {
  const actual = queryOptions({
    env,
    model,
    chatId: 'chat',
    sdkSessionId: 'replacement',
    demoDir: '/tmp/demo',
    resume: true,
    systemPrompt: 'plain',
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
  })
  expect(actual.resume).toBe('replacement')
  expect(actual.sessionId).toBeUndefined()
})

test('ChatQuery detects CLI resume diagnostics without logging stderr', () => {
  let stderr!: (data: string) => void
  stub.query.mockImplementation(({ options }) => {
    stderr = options.stderr
    return { close: vi.fn<AnyFn>() }
  })
  const chat = new ChatQuery({ ...options(), resume: 'lost' }, 'continue')
  stderr('No conversation found with session ID: lost')
  expect(chat.resumeFailed).toBe(true)
})

test('effort passes through and thinking is not set', () => {
  const o = options('high')
  expect(o.effort).toBe('high')
  expect(o).not.toHaveProperty('thinking')
  expect(options()).not.toHaveProperty('effort')
})
