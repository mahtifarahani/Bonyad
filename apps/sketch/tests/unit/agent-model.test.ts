import type * as ModelsModule from '../../server/agent/models.ts'
import type { ToolDeps } from '../../server/tools/sdk-tools.ts'

import { afterEach, expect, test, vi } from 'vitest'

import { createSketchAgent } from '../../server/agent/agent.ts'
import { readEnv } from '../../server/env.ts'

const stub = vi.hoisted(() => ({
  query: vi.fn<() => { close: () => void }>(() => ({
    close: vi.fn<() => void>(),
  })),
  instructions: vi.fn<(options: { vision: boolean }) => string>(() => 'plain'),
}))
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({ query: stub.query }))
vi.mock('../../server/agent/models.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof ModelsModule>()),
  fetchModels: async () => ({
    list: [
      {
        id: 'configured',
        vision: true,
        contextWindow: 128000,
        maxOutputTokens: 16384,
      },
    ],
  }),
}))
vi.mock('../../server/agent/instructions.ts', () => ({
  buildInstructions: stub.instructions,
}))
vi.mock('../../server/tools/sdk-tools.ts', () => ({
  sketchMcpServer: () => ({ type: 'sdk' }),
}))

afterEach(() => vi.clearAllMocks())

test('a stored model missing after discovery falls back to the configured model and default limits', async () => {
  const agent = await createSketchAgent({
    env: readEnv({
      AGENT_BASE_URL: 'https://example.test/v1',
      AGENT_MODEL: 'configured',
    }),
    repoRoot: '/tmp/repo',
  })
  const chat = agent.open({
    chatId: 'chat',
    model: 'no-longer-listed',
    first: 'continue',
    resume: true,
    sdkSessionId: 'stored-session',
    deps: {} as ToolDeps,
    gate: () => null,
  })
  expect(stub.query).toHaveBeenCalledWith(
    expect.objectContaining({
      options: expect.objectContaining({
        model: 'configured',
        resume: 'stored-session',
        env: expect.objectContaining({
          ANTHROPIC_MODEL: 'configured',
          CLAUDE_CODE_MAX_CONTEXT_TOKENS: '128000',
          CLAUDE_CODE_MAX_OUTPUT_TOKENS: '16384',
        }),
      }),
    }),
  )
  expect(stub.instructions).toHaveBeenCalledWith(
    expect.objectContaining({ vision: false }),
  )
  await chat.close()
  await agent.close()
})

test('sdkEnv sends the family cap and no thinking option', async () => {
  const { fetchModels } = await vi.importActual<typeof ModelsModule>(
    '../../server/agent/models.ts',
  )
  const { queryOptions, sdkEnv } = await import('../../server/agent/sdk.ts')
  const env = readEnv({
    AGENT_BASE_URL: 'https://example.test/v1',
    AGENT_MODEL: 'fake-1',
  })
  const { list } = await fetchModels(env, async () =>
    Response.json({ data: [{ id: 'vendor/claude-sonnet-fake' }] }),
  )
  const model = list.find((model) => model.id === 'vendor/claude-sonnet-fake')!
  const options = queryOptions({
    env,
    model,
    chatId: 'chat',
    demoDir: '/tmp/demo',
    resume: false,
    systemPrompt: 'plain',
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
    effort: 'low',
  })
  expect(sdkEnv(env, model).CLAUDE_CODE_MAX_OUTPUT_TOKENS).toBe('64000')
  expect(options.env?.CLAUDE_CODE_MAX_OUTPUT_TOKENS).toBe('64000')
  expect(options.effort).toBe('low')
  expect(options).not.toHaveProperty('thinking')
  expect(options).not.toHaveProperty('maxThinkingTokens')
})
