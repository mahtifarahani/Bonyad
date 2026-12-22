import type * as SdkToolsModule from '../../server/tools/sdk-tools.ts'
import type * as ClaudeAgentSdkModule from '@anthropic-ai/claude-agent-sdk'
import type { DemoScope } from '../../server/tools/path-guard.ts'

import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, beforeEach, expect, test } from 'vitest'

import { ToolError } from '../../server/errors.ts'
import { PREVIEW_READ_ROOT as R } from '../../server/paths.ts'
import {
  displayPath,
  resolveAbsolute,
  resolveWrite,
} from '../../server/tools/path-guard.ts'

let tmp: string
let s: DemoScope
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), 'sketch-guard-'))
  s = { repoRoot: join(tmp, 'repo'), demo: join(tmp, 'demo') }
  mkdirSync(join(s.repoRoot, `${R}`), { recursive: true })
  mkdirSync(s.demo)
  writeFileSync(join(s.repoRoot, `${R}/x.ts`), 'x')
})
afterEach(() => rmSync(tmp, { recursive: true, force: true }))
const read = (path: string) => resolveAbsolute(path, { ...s, write: false })
test('a plain path is demo-relative', async () =>
  expect(await read('files/a.ts')).toBe(join(s.demo, 'files/a.ts')))
test('a read-root path reads from the repo', async () =>
  expect(await read(join(s.repoRoot, `${R}/x.ts`))).toBe(
    join(s.repoRoot, `${R}/x.ts`),
  ))
test('writes never reach a read root', async () => {
  expect(() => resolveWrite(s, `${R}/x.ts`)).toThrow(`read-only: ${R}/x.ts`)
  await expect(
    resolveAbsolute(join(s.repoRoot, `${R}/x.ts`), { ...s, write: true }),
  ).rejects.toThrow('read-only')
})
test('refuses .., paths outside every root, NUL and empty', async () => {
  for (const p of [
    '../x',
    'files/../../x',
    '/etc/passwd',
    'a\0b',
    '',
    'files/../x',
  ])
    await expect(read(p)).rejects.toThrow(ToolError)
})
test('refuses a symlink inside the demo that points outside', async () => {
  symlinkSync(s.repoRoot, join(s.demo, 'link'))
  await expect(read('link/secret.txt')).rejects.toThrow(
    'path resolves outside its folder',
  )
  expect(() => resolveWrite(s, 'link/new/nested.ts')).toThrow(
    'path resolves outside its folder',
  )
})
test('read roots cannot escape through symlinks or traversal', async () => {
  symlinkSync(s.demo, join(s.repoRoot, `${R}/link`))
  await expect(read(join(s.repoRoot, `${R}/link/secret`))).rejects.toThrow(
    'outside',
  )
  await expect(read(join(s.repoRoot, `${R}/../secret`))).rejects.toThrow(
    ToolError,
  )
})
test('refuses a .env next to a read root', async () => {
  const env = join(s.repoRoot, `${dirname(R)}/.env`)
  await expect(read(env)).rejects.toThrow(
    `path is outside the readable folders: ${env}`,
  )
})
test('read root prefixes need a segment boundary', async () =>
  await expect(read(join(s.repoRoot, `${R}-other/a`))).rejects.toThrow(
    ToolError,
  ))
test('the preview folder is readable, also by the path the demo imports it from', async () => {
  mkdirSync(join(s.repoRoot, R), { recursive: true })
  expect(await read(join(s.repoRoot, `${R}/mini-panel.tsx`))).toBe(
    join(s.repoRoot, `${R}/mini-panel.tsx`),
  )
  expect(() => resolveWrite(s, '../../preview/mini-panel.tsx')).toThrow(
    'read-only',
  )
  await expect(
    read(join(s.repoRoot, `${dirname(R)}/server/env.ts`)),
  ).rejects.toThrow('outside the readable folders')
})
test('displays demo and repo paths', () => {
  expect(displayPath(s, join(s.demo, 'files/a.ts'))).toBe('files/a.ts')
  expect(displayPath(s, join(s.repoRoot, `${R}/x.ts`))).toBe(`${R}/x.ts`)
})

test("prepared files are readable, raw uploads and another chat's are not, neither is writable", async () => {
  const prepared = join(tmp, 'chats/chat/prepared')
  const raw = join(tmp, 'chats/chat/files')
  const other = join(tmp, 'chats/other/prepared')
  for (const dir of [prepared, raw, other]) {
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'brief.txt'), 'A brief')
  }
  const options = { ...s, write: false, extraReadRoots: [prepared] }
  expect(await resolveAbsolute(join(prepared, 'brief.txt'), options)).toBe(
    join(prepared, 'brief.txt'),
  )
  for (const dir of [raw, other, `${prepared}-other`])
    await expect(
      resolveAbsolute(join(dir, 'brief.txt'), options),
    ).rejects.toThrow('outside')
  for (const dir of [prepared, raw, other])
    await expect(
      resolveAbsolute(join(dir, 'brief.txt'), { ...options, write: true }),
    ).rejects.toThrow(ToolError)
  symlinkSync(raw, join(prepared, 'escape'))
  await expect(
    resolveAbsolute(join(prepared, 'escape/brief.txt'), options),
  ).rejects.toThrow('outside')
  await expect(
    resolveAbsolute(`${prepared}/../files/brief.txt`, options),
  ).rejects.toThrow(ToolError)
})

test('policy hooks pass the chat prepared root to both read checks', async () => {
  const { policyHooks } = await import('../../server/tools/policy.ts')
  const prepared = join(tmp, 'chats/chat/prepared')
  mkdirSync(prepared, { recursive: true })
  const file = join(prepared, 'brief.txt')
  writeFileSync(file, 'A brief')
  const deps = {
    repoRoot: s.repoRoot,
    demoOf: () => s.demo,
    turnOf: () => 1,
    extraReadRoots: (id: string) => {
      expect(id).toBe('chat')
      return [prepared]
    },
  } as unknown as SdkToolsModule.ToolDeps
  const hooks = policyHooks('chat', deps, () => null)!
  for (const event of ['PreToolUse', 'PostToolUse'] as const) {
    const result = await hooks[event]![0].hooks[0](
      {
        hook_event_name: event,
        tool_name: 'Read',
        tool_input: { file_path: file },
        tool_use_id: 'read',
      } as ClaudeAgentSdkModule.HookInput,
      'read',
      { signal: new AbortController().signal },
    )
    expect(result).toEqual({})
  }
  for (const name of ['Write', 'Edit']) {
    const result = await hooks.PreToolUse![0].hooks[0](
      {
        hook_event_name: 'PreToolUse',
        tool_name: name,
        tool_input: {
          file_path: file,
          content: 'changed',
          old_string: 'A',
          new_string: 'B',
        },
        tool_use_id: 'write',
      } as ClaudeAgentSdkModule.HookInput,
      'write',
      { signal: new AbortController().signal },
    )
    expect(result).toHaveProperty(
      'hookSpecificOutput.permissionDecision',
      'deny',
    )
  }
})

test('a demo takes only .ts and .tsx files', async () => {
  const write = (path: string) => resolveAbsolute(path, { ...s, write: true })
  expect(await write('files/routes.tsx')).toBe(join(s.demo, 'files/routes.tsx'))
  for (const path of ['Cargo.toml', 'README.md', 'crates/api/src/main.rs'])
    await expect(write(path)).rejects.toThrow('a demo is only .ts and .tsx')
})
