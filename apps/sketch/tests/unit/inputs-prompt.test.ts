import type { AnyFn } from '../mock-types.ts'
import type { PromptContext } from '../../server/chats/prompt.ts'
import type { AttachmentInfo } from '../../shared/protocol-inputs.ts'

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeEach, expect, test, vi } from 'vitest'

const state = mkdtempSync(join(tmpdir(), 'sketch-inputs-prompt-'))
vi.stubEnv('SKETCH_STATE_DIR', state)
const { afterInputsTurn, inputsPrompt, inputToolDeps } =
  await import('../../server/chats/inputs.ts')
const {
  addAttachment,
  attachmentPath,
  listAttachments,
  preparedDir,
  removeAttachment,
} = await import('../../server/inputs/attachments.ts')
const { prepareAttachment } = await import('../../server/inputs/prepare.ts')
const { ChatStore } = await import('../../server/chats/store.ts')
const store = new ChatStore(join(state, 'store'))
const context = (turn: number, auto = false, id = 'chat'): PromptContext => ({
  id,
  turn,
  auto,
  store,
  note: null,
  body: { text: 'Continue' },
})
async function attach(name = 'brief.txt', id = 'chat') {
  return prepareAttachment(
    id,
    { name, bytes: Buffer.from('A brief') },
    { vision: true },
  )
}
beforeEach(() => rmSync(join(state, 'chats'), { recursive: true, force: true }))
afterAll(() => {
  vi.unstubAllEnvs()
  rmSync(state, { recursive: true, force: true })
})

test('the roster appears every turn and new files are announced once', async () => {
  expect(inputsPrompt(context(1))).toBe('')
  const a = await attach()
  const first = inputsPrompt(context(1))
  expect(first).toContain(
    `[attachments in this chat] brief.txt (text, id ${a.id})`,
  )
  expect(first).toContain('[new attachments]')
  expect(first).toContain(
    `prepared text at ${join(preparedDir('chat'), `${a.id}.txt`)}; read it with Read`,
  )
  expect(listAttachments('chat')[0].announcedTurn).toBeNull()
  await afterInputsTurn({ ...context(1), ok: true })
  expect(listAttachments('chat')[0].announcedTurn).toBe(1)
  expect(inputsPrompt(context(2))).toBe(
    `[attachments in this chat] brief.txt (text, id ${a.id})`,
  )
  const b = await attach('next.md')
  const next = inputsPrompt(context(3))
  expect(next).toContain(
    `brief.txt (text, id ${a.id}); next.md (text, id ${b.id})`,
  )
  expect(next.split('[new attachments]')[1]).not.toContain(a.id)
  await afterInputsTurn({ ...context(3), ok: true })
  expect(listAttachments('chat').map((a) => a.announcedTurn)).toEqual([1, 3])
})

test('an attachment announced in a failed turn is announced again', async () => {
  await attach()
  expect(inputsPrompt(context(1))).toContain('[new attachments]')
  await afterInputsTurn({ ...context(1), ok: false })
  expect(listAttachments('chat')[0].announcedTurn).toBeNull()
  expect(inputsPrompt(context(2))).toContain('[new attachments]')
  await afterInputsTurn({ ...context(2), ok: true })
  expect(inputsPrompt(context(3))).not.toContain('[new attachments]')
})

test('auto turns get the roster only', async () => {
  await attach()
  const prompt = inputsPrompt(context(1, true))
  expect(prompt).toContain('[attachments in this chat]')
  expect(prompt).not.toContain('[new attachments]')
  await afterInputsTurn({ ...context(1, true), ok: true })
  expect(listAttachments('chat')[0].announcedTurn).toBeNull()
  expect(inputsPrompt(context(2))).toContain('[new attachments]')
  await afterInputsTurn({ ...context(2), ok: false })
})

test('only the ids announced in that chat and turn are marked', async () => {
  const a = await attach()
  inputsPrompt(context(1))
  const b = await attach('later.txt')
  await attach('other.txt', 'other')
  inputsPrompt(context(1, false, 'other'))
  await removeAttachment('chat', a.id)
  await afterInputsTurn({ ...context(1), ok: true })
  expect(listAttachments('chat')).toMatchObject([
    { id: b.id, announcedTurn: null },
  ])
  expect(listAttachments('other')[0].announcedTurn).toBeNull()
  await afterInputsTurn({ ...context(1, false, 'other'), ok: false })
})

test('image and figma announcements keep the panel look rule and source hints', () => {
  const kinds = ['image', 'figma', 'table', 'pdf'] as const
  mkdirSync(join(state, 'chats/chat'), { recursive: true })
  writeFileSync(
    join(state, 'chats/chat/attachments.json'),
    JSON.stringify(
      kinds.map(
        (kind) =>
          ({
            id: kind,
            name: `${kind}.source`,
            kind,
            size: 1,
            addedAt: 1,
            announcedTurn: null,
          }) satisfies AttachmentInfo,
      ),
    ),
  )
  const prompt = inputsPrompt(context(1))
  expect(prompt).toContain(
    'call mcp__sketch__read_attachment({"id":"image"}) to see it',
  )
  expect(prompt).toContain('Figma frame «figma.source» (id figma)')
  expect(
    prompt.match(
      /It gives content and layout only; the look follows the panel's rules. List differences in your summary\./g,
    ),
  ).toHaveLength(2)
  for (const id of ['table', 'pdf'])
    expect(prompt).toContain(join(preparedDir('chat'), `${id}.txt`))
})

test('input tool dependencies expose only the requested chat attachments and prepared root', async () => {
  const a = await attach()
  await attach('other.txt', 'other')
  const deps = inputToolDeps()
  expect(deps.attachmentsOf!('chat')).toEqual([a])
  expect(deps.attachmentFile!('chat', a)).toBe(attachmentPath('chat', a))
  expect(deps.preparedOf!('chat')).toBe(preparedDir('chat'))
  expect(deps.extraReadRoots!('chat')).toEqual([preparedDir('chat')])
})

test('INP_READ calls read_attachment on step zero and echoes the prepared result', async () => {
  const { script } = await import('../../scripts/fake-inputs.ts')
  const call = vi.fn<AnyFn>()
  const reply = vi.fn<AnyFn>()
  const c = {
    folder: '',
    text: 'INP_READ brief',
    step: 0,
    messages: [],
    call,
    reply,
    write: vi.fn<AnyFn>(),
  }
  expect(await script(c)).toBe(true)
  expect(call).toHaveBeenCalledWith('mcp__sketch__read_attachment', {
    id: 'brief',
  })
  await script({
    ...c,
    step: 1,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'tool_result',
            content: [{ type: 'text', text: 'Prepared brief' }],
          },
        ],
      },
    ],
  })
  expect(reply).toHaveBeenCalledWith('Read attachment: Prepared brief')
})

test('a swagger announcement carries the index and the rules, never the raw spec', async () => {
  const index =
    '# Voucher API\n## Vouchers\nlistVouchers GET /vouchers — List vouchers\nschemas: Voucher'
  const a = await addAttachment(
    'chat',
    {
      name: 'api.yaml',
      bytes: Buffer.from('openapi: 3.0.0\ninfo:\n  description: RAW_SPEC_ONLY'),
    },
    {
      vision: true,
      async prepare(a) {
        mkdirSync(preparedDir('chat'), { recursive: true })
        writeFileSync(join(preparedDir('chat'), `${a.id}.index.txt`), index)
      },
    },
  )
  const prompt = inputsPrompt(context(1))
  expect(prompt).toContain(
    `swagger «Voucher API» (id ${a.id}). It is the API: take field names, types, enums and filter parameters from mcp__sketch__api_spec; mock data follows the response schema; write "// operation: <key>" above each mock hook in files/mock-api.ts; name each field you add that the spec lacks, with its reason, in your summary. Index:\n${index}`,
  )
  expect(prompt).not.toContain('RAW_SPEC_ONLY')
  expect(prompt).not.toContain('openapi:')
  await afterInputsTurn({ ...context(1), ok: true })
  expect(inputsPrompt(context(2))).not.toContain('It is the API')
})
