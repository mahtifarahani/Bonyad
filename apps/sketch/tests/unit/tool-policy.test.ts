import type { ToolDeps } from '../../server/tools/sdk-tools.ts'
import type { HookInput } from '@anthropic-ai/claude-agent-sdk'

import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { PREVIEW_READ_ROOT } from '../../server/paths.ts'
import { ERROR_REMINDER } from '../../server/preview/report.ts'
import { resolveAbsolute } from '../../server/tools/path-guard.ts'
import { policyHooks } from '../../server/tools/policy.ts'

let root: string
let demo: string
let deps: ToolDeps
let reason: string | null
let turn: number
let hooks: NonNullable<ReturnType<typeof policyHooks>>
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-policy-'))
  demo = join(root, 'demos/chat')
  for (const path of ['demos/chat', PREVIEW_READ_ROOT])
    await mkdir(join(root, path), { recursive: true })
  await writeFile(join(demo, 'a.tsx'), 'export {};')
  reason = null
  turn = 1
  deps = {
    turnOf: () => turn,
    repoRoot: root,
    demoOf: () => demo,
    check: vi.fn<() => Promise<object>>(async () => ({
      ok: false,
      buildErrors: ['x'],
      runtimeErrors: [],
      consoleErrors: [],
      empty: false,
      timedOut: false,
    })),
  } as unknown as ToolDeps
  hooks = policyHooks('chat', deps, () => reason)!
})
afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})
async function hook(
  name: string,
  input: object,
  event: 'PreToolUse' | 'PostToolUse' | 'PostToolUseFailure' = 'PreToolUse',
) {
  return hooks[event]![0].hooks[0](
    {
      hook_event_name: event,
      tool_name: name,
      tool_input: input,
      tool_use_id: 'call',
    } as HookInput,
    'call',
    { signal: new AbortController().signal },
  )
}
const deny = (reason: string) => ({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: reason,
  },
})
test('policy allows writes only in the demo', async () => {
  expect(
    await hook('Write', { file_path: join(demo, 'a.tsx'), content: 'x' }),
  ).toEqual({})
  expect(
    await hook('Write', {
      file_path: join(root, PREVIEW_READ_ROOT, 'x.ts'),
      content: 'x',
    }),
  ).toEqual(deny(`read-only: ${PREVIEW_READ_ROOT}/x.ts`))
  expect(
    await hook('Write', { file_path: '/tmp/x', content: 'x' }),
  ).toHaveProperty('hookSpecificOutput.permissionDecision', 'deny')
})
test('policy denies escapes', async () => {
  await symlink('/etc', join(demo, 'link'))
  for (const [name, input] of [
    ['Read', { file_path: join(demo, '../x') }],
    ['Read', { file_path: `${demo}/../x` }],
    ['Read', { file_path: join(demo, 'link/hosts') }],
    ['Read', { file_path: '/etc/hosts' }],
    ['Glob', { pattern: '/etc/*' }],
    ['Grep', { pattern: 'x', path: '/etc' }],
    ['Grep', { glob: '../**' }],
  ] as const)
    expect(await hook(name, input)).toHaveProperty(
      'hookSpecificOutput.permissionDecision',
      'deny',
    )
})
test('policy allows read roots and default search paths', async () => {
  expect(
    await hook('Read', {
      file_path: join(root, PREVIEW_READ_ROOT, 'host.tsx'),
    }),
  ).toEqual({})
  expect(
    await hook('Glob', {
      path: join(root, PREVIEW_READ_ROOT),
      pattern: '**/*',
    }),
  ).toEqual({})
  expect(await hook('Grep', { pattern: 'x' })).toEqual({})
  expect(await hook('Glob', { pattern: '**/*' })).toEqual({})
})
test('policy caps Write and resulting Edit bytes, including replace_all and literal replacement', async () => {
  expect(
    await hook('Write', { file_path: 'b.ts', content: 'x'.repeat(262145) }),
  ).toEqual(deny('file too large: 262145 bytes (max 262144)'))
  expect(
    await hook('Write', { file_path: 'b.ts', content: 'x'.repeat(262144) }),
  ).toEqual({})
  await writeFile(join(demo, 'b.ts'), 'aa')
  expect(
    await hook('Edit', {
      file_path: 'b.ts',
      old_string: 'a',
      new_string: 'x'.repeat(131073),
      replace_all: true,
    }),
  ).toEqual(deny('file too large: 262146 bytes (max 262144)'))
  expect(
    await hook('Edit', {
      file_path: 'b.ts',
      old_string: 'a',
      new_string: 'x'.repeat(262144),
    }),
  ).toEqual(deny('file too large: 262145 bytes (max 262144)'))
})
test('gate is first for every tool', async () => {
  for (reason of [
    'Tool gate: chat cancelled',
    'Tool gate: turn has ended',
    'Tool gate: runner closed',
  ])
    for (const name of [
      'Write',
      'Read',
      'Edit',
      'Glob',
      'Grep',
      'Skill',
      'Bash',
      'mcp__sketch__screenshot',
    ])
      expect(await hook(name, {})).toEqual(deny(reason))
})
test('policy allows MCP tools and denies unknown tools', async () => {
  for (const name of ['mcp__sketch__check_preview', 'mcp__sketch__screenshot'])
    expect(await hook(name, {})).toEqual({})
  for (const name of ['Bash', 'WebFetch', 'Skill'])
    expect(await hook(name, {})).toHaveProperty(
      'hookSpecificOutput.permissionDecision',
      'deny',
    )
})
test('post hook returns the preview report and check failures', async () => {
  expect(
    await hook('Write', { file_path: 'a.tsx' }, 'PostToolUse'),
  ).toHaveProperty(
    'hookSpecificOutput.additionalContext',
    expect.stringContaining('preview: errors.'),
  )
  expect(
    await hook('Edit', { file_path: 'a.tsx' }, 'PostToolUse'),
  ).toHaveProperty(
    'hookSpecificOutput.additionalContext',
    expect.stringContaining(ERROR_REMINDER),
  )
  vi.mocked(deps.check).mockRejectedValue(new Error('boom\ndetail'))
  expect(
    await hook('Write', { file_path: 'a.tsx' }, 'PostToolUse'),
  ).toHaveProperty(
    'hookSpecificOutput.additionalContext',
    expect.stringContaining(
      'the check itself failed (boom). Call check_preview again.',
    ),
  )
})

test('resolveAbsolute resolves relative names under the demo, including apps and packages', async () => {
  for (const path of ['a.ts', 'apps/panel/src/a.ts', 'packages/demo.ts']) {
    expect(
      await resolveAbsolute(path, { demo, repoRoot: root, write: true }),
    ).toBe(join(demo, path))
  }
})
test('resolveAbsolute rejects dangling symlinks and symlinked write ancestors', async () => {
  await symlink('/not-a-real-folder', join(demo, 'dangling'))
  await symlink('/tmp', join(demo, 'outside'))
  for (const path of ['dangling/file', 'outside/new/file']) {
    await expect(
      resolveAbsolute(path, { demo, repoRoot: root, write: true }),
    ).rejects.toThrow('path resolves outside its folder:')
  }
})

test('a successful write check uses the exact preview report', async () => {
  vi.mocked(deps.check).mockResolvedValue({
    ok: true,
    buildErrors: [],
    runtimeErrors: [],
    consoleErrors: [],
    empty: false,
    timedOut: false,
  })
  expect(await hook('Write', { file_path: 'a.tsx' }, 'PostToolUse')).toEqual({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: 'preview: OK, no errors.',
    },
  })
  expect(await hook('mcp__sketch__ask_user', {}, 'PostToolUse')).toEqual({})
  expect(deps.check).toHaveBeenCalledTimes(1)
})

test.each(['Write', 'Edit'])(
  '%s reports Tabler icon names that do not exist',
  async (name) => {
    await writeFile(
      join(demo, 'a.tsx'),
      "import { IconEdit, IconEditOutlined } from '@tabler/icons-react';",
    )
    vi.mocked(deps.check).mockResolvedValue({
      ok: true,
      buildErrors: [],
      runtimeErrors: [],
      consoleErrors: [],
      empty: false,
      timedOut: false,
    })
    const result = await hook(name, { file_path: 'a.tsx' }, 'PostToolUse')
    expect(result).toHaveProperty(
      'hookSpecificOutput.additionalContext',
      expect.stringContaining(
        "icons: a.tsx: 'IconEditOutlined' is not in @tabler/icons-react",
      ),
    )
    expect(JSON.stringify(result)).not.toContain("'IconEdit' is not")
  },
)

const editArgs = {
  file_path: 'a.tsx',
  old_string: 'export',
  new_string: 'export',
}
const budgetMessage =
  'Edit budget reached for a.tsx. You created this file: rewrite it whole with one Write now. Do not leave the turn with a broken preview.'
const rereadMessage =
  'Read denied for a.tsx: the content is already in context and unchanged in this chat turn. Use it without re-reading; read again only after the file changes.'

test('three successful Edits per file per turn; Writes do not bypass the cap', async () => {
  for (let n = 0; n < 3; n++) {
    expect(await hook('Edit', editArgs)).toEqual({})
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(
    await hook('Edit', { ...editArgs, file_path: join(demo, 'a.tsx') }),
  ).toEqual(deny(budgetMessage))
  expect(await hook('Edit', { ...editArgs, file_path: 'b.tsx' })).toEqual({})
  expect(
    await hook('Write', { file_path: 'a.tsx', content: 'export {};' }),
  ).toEqual({})
  // A failed Write has no PostToolUse and must not restore the budget.
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  await writeFile(join(demo, 'a.tsx'), 'export {};')
  await hook('Write', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  turn++
  expect(await hook('Edit', editArgs)).toEqual({})
})

test('unchanged demo re-reads are denied, including absolute aliases, but not read roots', async () => {
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Read', { file_path: join(demo, 'a.tsx') })).toEqual(
    deny(rereadMessage),
  )
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual(
    deny(rereadMessage),
  )
  const original = join(root, PREVIEW_READ_ROOT, 'Original.tsx')
  await writeFile(original, 'export {};')
  for (let n = 0; n < 2; n++)
    expect(await hook('Read', { file_path: original })).toEqual({})
  turn++
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
})

test.each(['Write', 'Edit'])(
  'a read is allowed after %s changes the demo file',
  async (name) => {
    expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
    await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
    await writeFile(join(demo, 'a.tsx'), 'export const changed = true;')
    await hook(name, { file_path: 'a.tsx' }, 'PostToolUse')
    expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
    await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
    expect(await hook('Read', { file_path: 'a.tsx' })).toEqual(
      deny(rereadMessage),
    )
  },
)

test('failed and denied Edits do not count; successful state stays isolated between chats', async () => {
  for (let n = 0; n < 5; n++) {
    const args = { ...editArgs, old_string: 'missing' }
    expect(await hook('Edit', args)).toEqual({})
    await hook('Edit', args, 'PostToolUseFailure')
  }
  reason = 'Tool gate: chat cancelled'
  expect(await hook('Edit', editArgs)).toEqual(deny(reason))
  reason = null
  for (let n = 0; n < 3; n++) {
    expect(await hook('Edit', editArgs)).toEqual({})
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  const other = policyHooks('other', deps, () => null)!
  for (const name of ['Edit', 'Read'])
    expect(
      await other.PreToolUse![0].hooks[0](
        {
          hook_event_name: 'PreToolUse',
          tool_name: name,
          tool_input: editArgs,
        } as HookInput,
        'other-call',
        { signal: new AbortController().signal },
      ),
    ).toEqual({})
})

test('extra edit allowances are per file and per turn', async () => {
  deps.extraEditsOf = () => (turn === 1 ? { [join(demo, 'a.tsx')]: 2 } : {})
  for (let n = 0; n < 5; n++) {
    expect(await hook('Edit', editArgs)).toEqual({})
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  await writeFile(join(demo, 'b.tsx'), 'export {};')
  for (let n = 0; n < 3; n++) {
    const args = { ...editArgs, file_path: 'b.tsx' }
    expect(await hook('Edit', args)).toEqual({})
    await hook('Edit', args, 'PostToolUse')
  }
  expect(await hook('Edit', { ...editArgs, file_path: 'b.tsx' })).toEqual(
    deny(budgetMessage.replace('a.tsx', 'b.tsx')),
  )
  turn++
  for (let n = 0; n < 3; n++) {
    expect(await hook('Edit', editArgs)).toEqual({})
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
})

test('failed reads do not count and different ranges of long files remain readable', async () => {
  const file = join(demo, 'mock-api.ts')
  await writeFile(
    file,
    Array.from({ length: 2400 }, (_, i) => `line ${i}`).join('\n'),
  )
  const first = { file_path: file, offset: 1, limit: 2000 }
  for (let n = 0; n < 3; n++) expect(await hook('Read', first)).toEqual({})
  await hook('Read', first, 'PostToolUse')
  expect(await hook('Read', first)).toHaveProperty(
    'hookSpecificOutput.permissionDecision',
    'deny',
  )
  const rest = { file_path: file, offset: 2001, limit: 400 }
  expect(await hook('Read', rest)).toEqual({})
  await hook('Read', rest, 'PostToolUse')
  expect(await hook('Read', rest)).toHaveProperty(
    'hookSpecificOutput.permissionDecision',
    'deny',
  )
  expect(await hook('Read', { ...rest, limit: 200 })).toEqual({})
  expect(await hook('Read', { file_path: file })).toEqual({})
})

test('policy denies Skill', async () => {
  expect(await hook('Skill', { skill: 'dataviz' })).toEqual(
    deny('tool is not allowed: Skill'),
  )
})

test('parallel Edits to one file cannot overshoot the successful-edit cap', async () => {
  const pending = deny(
    'Edit already in progress for a.tsx. Wait for its result before editing this file again.',
  )
  for (let n = 0; n < 3; n++) {
    const results = await Promise.all(
      Array.from({ length: 4 }, () => hook('Edit', editArgs)),
    )
    expect(
      results.filter((result) => !('hookSpecificOutput' in result)),
    ).toHaveLength(1)
    expect(results.filter((result) => 'hookSpecificOutput' in result)).toEqual([
      pending,
      pending,
      pending,
    ])
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
})

test('a full Read restores the Edit budget; a partial Read does not', async () => {
  for (let n = 0; n < 3; n++) {
    expect(await hook('Edit', editArgs)).toEqual({})
    await hook('Edit', editArgs, 'PostToolUse')
  }
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  await hook('Read', { file_path: 'a.tsx', offset: 1, limit: 5 }, 'PostToolUse')
  expect(await hook('Edit', editArgs)).toEqual(deny(budgetMessage))
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Edit', editArgs)).toEqual({})
})

test('a failed Edit allows the re-read the prompt asks for', async () => {
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual(
    deny(rereadMessage),
  )
  await hook('Edit', editArgs)
  await hook('Edit', editArgs, 'PostToolUseFailure')
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
})

test('a compaction makes the unchanged-read denial stale, so reads are allowed again', async () => {
  let compactions = 0
  deps.compactionsOf = () => compactions
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual(
    deny(rereadMessage),
  )
  compactions++
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual({})
  await hook('Read', { file_path: 'a.tsx' }, 'PostToolUse')
  expect(await hook('Read', { file_path: 'a.tsx' })).toEqual(
    deny(rereadMessage),
  )
})
