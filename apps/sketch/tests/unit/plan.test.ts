import type { ToolDeps } from '../../server/tools/sdk-tools.ts'
import type { HookInput } from '@anthropic-ai/claude-agent-sdk'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test } from 'vitest'

import { Runner } from '../../server/chats/runner.ts'
import { ChatStore } from '../../server/chats/store.ts'
import { MetricsStore } from '../../server/metrics/store.ts'
import { QuestionBroker } from '../../server/tools/ask-user.ts'
import { policyHooks } from '../../server/tools/policy.ts'
import { sketchMcpServer } from '../../server/tools/sdk-tools.ts'

const plan = {
  screens: ['Overview'],
  reshape: ['example.tsx'],
  create: ['files/data.ts', 'files/Overview.tsx'],
}
let root: string
let deps: ToolDeps
let store: ChatStore
const text = (output: CallToolResult) =>
  output.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-plan-'))
  await mkdir(join(root, 'demo/files'), { recursive: true })
  store = new ChatStore(join(root, 'chats'))
  for (const id of ['chat', 'other'])
    store.create({ id, model: 'fake-1', createdAt: 0 })
  const runner = new Runner({
    store,
    metrics: new MetricsStore(join(root, 'metrics')),
    questions: new QuestionBroker({ emit() {} }),
    agent: () => {
      throw new Error('No model calls in this test')
    },
    previewOrigin: 'http://localhost',
  })
  deps = {
    ...runner.toolDeps(),
    repoRoot: root,
    demoOf: () => join(root, 'demo'),
    check: async () => ({
      ok: true,
      buildErrors: [],
      runtimeErrors: [],
      consoleErrors: [],
      empty: false,
      timedOut: false,
    }),
    shoot: async () => ({
      files: ['shot.png'],
      pngs: [Buffer.from('png')],
      dropped: 0,
    }),
    vision: () => true,
    askGate: () => null,
  }
})
afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

async function call(name: string, input = {}, chatId = 'chat') {
  const server = sketchMcpServer(chatId, deps).instance
  try {
    const registered = server as unknown as {
      _registeredTools: Record<
        string,
        {
          handler(
            input: object,
            extra: { signal: AbortSignal },
          ): Promise<CallToolResult>
        }
      >
    }
    const handler = registered._registeredTools[name]
    expect(handler, `${name} must be registered`).toBeDefined()
    return await handler!.handler(input, {
      signal: new AbortController().signal,
    })
  } finally {
    await server.close()
  }
}

async function context(name: string, tool_input = {}) {
  const hooks = policyHooks('chat', deps, () => null)!
  const output = await hooks.PostToolUse![0]!.hooks[0]!(
    {
      hook_event_name: 'PostToolUse',
      tool_name: name,
      tool_input,
      tool_use_id: 'tool',
    } as HookInput,
    'tool',
    { signal: new AbortController().signal },
  )
  return 'hookSpecificOutput' in output ? output.hookSpecificOutput : undefined
}

function pointer(output: string, written: number, next?: string) {
  expect(output.split('\n')[0]).toBe(
    next
      ? `plan: next file ${next} (${written} of 2 written)`
      : 'plan: all 2 create files written; run check_preview',
  )
  expect(output.match(/^plan: /gm)).toHaveLength(1)
}

test('a recorded plan prefixes later tool results with one pointer line', async () => {
  expect(text(await call('record_plan', { plan }))).not.toContain('plan: ')
  pointer(text(await call('check_preview')), 0, 'files/data.ts')
  pointer(
    text(await call('read_attachment', { id: 'missing' })),
    0,
    'files/data.ts',
  )
  await writeFile(join(root, 'demo/files/data.ts'), 'export const data = [];')
  pointer(text(await call('screenshot')), 1, 'files/Overview.tsx')
  await writeFile(join(root, 'demo/files/Overview.tsx'), 'export {};')
  pointer(
    text(await call('delete_file', { path: 'files/data.ts' })),
    1,
    'files/data.ts',
  )
  expect(await call('screenshot')).toMatchObject({
    content: [
      { type: 'text', text: expect.stringContaining('plan: next file') },
      { type: 'image', mimeType: 'image/png' },
    ],
  })
})

test('no plan, no pointer', async () => {
  expect(text(await call('check_preview')).startsWith('preview: OK')).toBe(true)
  expect(await context('Grep')).toBeUndefined()
})

test('native reads, searches and write feedback carry a pointer, not duplicate MCP context', async () => {
  await call('record_plan', { plan })
  await writeFile(join(root, 'demo/files/data.ts'), 'export const data = [];')
  for (const [name, input] of [
    ['Write', { file_path: 'files/data.ts' }],
    ['Read', { file_path: 'files/data.ts' }],
    ['Glob', {}],
    ['Grep', {}],
  ] as const) {
    const output = await context(name, input)
    expect(output).toMatchObject({ hookEventName: 'PostToolUse' })
    pointer(
      (output as { additionalContext: string }).additionalContext,
      1,
      'files/Overview.tsx',
    )
  }
  expect(await context('mcp__sketch__check_preview')).toBeUndefined()
})

test('ask_user can record a plan without changing its answers', async () => {
  deps.questions = new QuestionBroker({
    emit: (id, event) => {
      if (event.type === 'question')
        deps.questions.answer(id, event.qid, { 'Which?': 'A' })
    },
  })
  const output = await call('ask_user', {
    plan,
    questions: [
      { question: 'Which?', options: [{ label: 'A' }, { label: 'B' }] },
    ],
  })
  expect(JSON.parse(text(output))).toMatchObject({ answers: { 'Which?': 'A' } })
  pointer(text(await call('check_preview')), 0, 'files/data.ts')
})

test('plans do not leak between chats or turns', async () => {
  await call('record_plan', { plan })
  expect(text(await call('check_preview', {}, 'other'))).not.toContain('plan: ')
  store.update('chat', { turns: 1 })
  expect(text(await call('check_preview'))).not.toContain('plan: ')
  await call('record_plan', { plan })
  pointer(text(await call('check_preview')), 0, 'files/data.ts')
})

test('a plan cannot be replaced or count paths outside the demo', async () => {
  await writeFile(join(root, 'outside.ts'), 'export {};')
  await symlink(join(root, 'outside.ts'), join(root, 'demo/files/link.ts'))
  for (const file of [
    '../outside.ts',
    join(root, 'outside.ts'),
    'files/link.ts',
  ]) {
    expect(
      await call('record_plan', { plan: { ...plan, create: [file] } }),
    ).toMatchObject({
      isError: true,
    })
    expect(text(await call('check_preview'))).not.toContain('plan: ')
  }
  await call('record_plan', { plan })
  expect(
    await call('record_plan', { plan: { ...plan, create: [] } }),
  ).toMatchObject({
    isError: true,
  })
  pointer(text(await call('check_preview')), 0, 'files/data.ts')
})

test('an invalid plan is rejected before asking the user for answers', async () => {
  let questionsAsked = 0
  deps.questions = new QuestionBroker({
    emit: (id, event) => {
      if (event.type === 'question') {
        questionsAsked++
        deps.questions.answer(id, event.qid, { 'Which?': 'A' })
      }
    },
  })
  expect(
    await call('ask_user', {
      plan: { ...plan, create: ['../outside.ts'] },
      questions: [
        { question: 'Which?', options: [{ label: 'A' }, { label: 'B' }] },
      ],
    }),
  ).toMatchObject({ isError: true })
  expect(questionsAsked).toBe(0)
  expect(text(await call('check_preview'))).not.toContain('plan: ')
})

test('a failed native tool keeps its plan pointer', async () => {
  await call('record_plan', { plan })
  const hooks = policyHooks('chat', deps, () => null)!
  const output = await hooks.PostToolUseFailure![0]!.hooks[0]!(
    {
      hook_event_name: 'PostToolUseFailure',
      tool_name: 'Edit',
      tool_input: { file_path: 'files/data.ts' },
      tool_use_id: 'edit',
      error: 'Text not found',
    } as HookInput,
    'edit',
    { signal: new AbortController().signal },
  )
  expect(output).toMatchObject({
    hookSpecificOutput: {
      hookEventName: 'PostToolUseFailure',
      additionalContext: 'plan: next file files/data.ts (0 of 2 written)',
    },
  })
})

test('parallel record_plan calls cannot replace the first plan', async () => {
  const outputs = await Promise.all([
    call('record_plan', { plan }),
    call('record_plan', { plan: { ...plan, screens: ['Replacement'] } }),
  ])
  expect(outputs.filter((output) => output.isError)).toHaveLength(1)
  expect(deps.planOf?.('chat')).toEqual(plan)
})
