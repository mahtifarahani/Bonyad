import type { PreviewReport } from '../../shared/protocol.ts'
import type { HookInput } from '@anthropic-ai/claude-agent-sdk'

import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test } from 'vitest'

import { policyHooks } from '../../server/tools/policy.ts'

let root: string
let demo: string
let report: PreviewReport | undefined
let hooks: NonNullable<ReturnType<typeof policyHooks>>
const rel = 'files/Overview.tsx'
const edit = { file_path: rel, old_string: 'export', new_string: 'export' }
const rewrite = `Edit budget reached for ${rel}. You created this file: rewrite it whole with one Write now. Do not leave the turn with a broken preview.`
const green: PreviewReport = {
  ok: true,
  buildErrors: [],
  runtimeErrors: [],
  consoleErrors: [],
  empty: false,
  timedOut: false,
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-budget-'))
  demo = join(root, 'demos/chat')
  await mkdir(join(demo, 'files'), { recursive: true })
  await writeFile(join(demo, rel), 'export {};')
  report = undefined
  hooks = policyHooks(
    'chat',
    {
      repoRoot: root,
      demoOf: () => demo,
      turnOf: () => 1,
      check: async () => report ?? green,
    },
    () => null,
  )!
})
afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

async function hook(
  event: 'PreToolUse' | 'PostToolUse',
  name = 'Edit',
  input: object = edit,
) {
  return hooks[event]![0]!.hooks[0]!(
    {
      hook_event_name: event,
      tool_name: name,
      tool_input: input,
      tool_use_id: 'edit',
    } as HookInput,
    'edit',
    { signal: new AbortController().signal },
  )
}

async function atBudget() {
  for (let n = 0; n < 3; n++) {
    expect(await hook('PreToolUse')).toEqual({})
    await hook('PostToolUse')
  }
}

function denial(reason: string) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }
}

test('created file: the budget denial asks for one whole Write', async () => {
  await atBudget()
  expect(await hook('PreToolUse')).toEqual(denial(rewrite))
  expect(
    await hook('PreToolUse', 'Write', {
      file_path: rel,
      content: 'export const fixed = true;',
    }),
  ).toEqual({})
  expect(await hook('PreToolUse')).toEqual(denial(rewrite))
})

test('a created file named in a red report still needs a whole Write', async () => {
  await atBudget()
  report = { ...green, ok: false, consoleErrors: [`${rel}: invalid value`] }
  expect(await hook('PreToolUse')).toEqual(denial(rewrite))
})
