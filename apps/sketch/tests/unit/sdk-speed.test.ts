import { afterEach, expect, test, vi } from 'vitest'

import { queryOptions, sdkEnv } from '../../server/agent/sdk.ts'
import { readEnv } from '../../server/env.ts'

const model = {
  id: 'fake-1',
  vision: false,
  contextWindow: 10000,
  maxOutputTokens: 2000,
  efforts: [],
}

afterEach(() => vi.unstubAllEnvs())

test.each([
  ['default', undefined, true],
  ['enabled', '1', true],
  ['disabled', '0', false],
] as const)('priority request configuration: %s', (_label, fast, enabled) => {
  vi.stubEnv('CLAUDE_CODE_EXTRA_BODY', '{"untrusted":true}')
  const env = readEnv({
    AGENT_BASE_URL: 'http://127.0.0.1:1/v1',
    AGENT_MODEL: model.id,
    SKETCH_FAST: fast,
  })
  const childEnv = sdkEnv(env, model)
  const options = queryOptions({
    env,
    model,
    chatId: 'test-chat',
    demoDir: '/tmp/sketch-speed-test',
    resume: false,
    systemPrompt: 'test',
    mcpServers: {},
    hooks: {},
    abort: new AbortController(),
  })
  expect(options.env).toEqual(childEnv)
  expect(childEnv).not.toHaveProperty('CLAUDE_CODE_SUBAGENT_MODEL')
  const extraBody = childEnv.CLAUDE_CODE_EXTRA_BODY
  expect(extraBody === undefined ? undefined : JSON.parse(extraBody)).toEqual(
    enabled ? { service_tier: 'priority' } : undefined,
  )
})
