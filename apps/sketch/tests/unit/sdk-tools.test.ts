import type { ToolDeps } from '../../server/tools/sdk-tools.ts'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { displayToolName } from '../../server/chats/sdk-events.ts'
import { ERROR_REMINDER } from '../../server/preview/report.ts'
import { askGate, QuestionBroker } from '../../server/tools/ask-user.ts'
import { sketchMcpServer } from '../../server/tools/sdk-tools.ts'

let root: string
let deps: ToolDeps
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-tools-'))
  await mkdir(join(root, 'demos/chat'), { recursive: true })
  deps = {
    repoRoot: root,
    demoOf: () => join(root, 'demos/chat'),
    turnOf: () => 2,
    check: vi.fn<ToolDeps['check']>(async () => ({
      ok: false,
      buildErrors: ['broken'],
      runtimeErrors: [],
      consoleErrors: [],
      timedOut: false,
      empty: false,
    })),
    shoot: vi.fn<ToolDeps['shoot']>(async () => ({
      files: ['shot.png'],
      pngs: [Buffer.from('png')],
      dropped: 0,
    })),
    vision: () => true,
    questions: new QuestionBroker({ emit: () => {} }),
  }
})
afterEach(async () => {
  await rm(root, { recursive: true, force: true })
  vi.clearAllMocks()
})
async function run(name: string, input = {}) {
  const server = sketchMcpServer('chat', deps).instance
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
  const result = await registered._registeredTools[name].handler(input, {
    signal: new AbortController().signal,
  })
  return {
    ...result,
    text: result.content
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join(''),
    images: result.content.filter((c) => c.type === 'image'),
  }
}
test('displayToolName strips the MCP prefix', () => {
  expect(displayToolName('mcp__sketch__check_preview')).toBe('check_preview')
  expect(displayToolName('Read')).toBe('Read')
})
test('delete_file appends preview feedback and ToolError becomes isError', async () => {
  await writeFile(join(root, 'demos/chat/example.tsx'), 'hello')
  expect((await run('delete_file', { path: 'example.tsx' })).text).toContain(
    ERROR_REMINDER,
  )
  expect(await run('delete_file', { path: '../x' })).toMatchObject({
    isError: true,
  })
})
test('screenshot attaches a PNG only for vision models', async () => {
  expect((await run('screenshot')).images).toEqual([
    {
      type: 'image',
      mimeType: 'image/png',
      data: Buffer.from('png').toString('base64'),
    },
  ])
  deps.vision = () => false
  const result = await run('screenshot')
  expect(result.images).toEqual([])
  expect(result.text).toContain('cannot see images')
})
test('check_preview formats the report and unexpected errors propagate', async () => {
  expect((await run('check_preview')).text).toContain(ERROR_REMINDER)
  vi.mocked(deps.check).mockRejectedValue(new Error('unexpected'))
  await expect(run('check_preview')).rejects.toThrow('unexpected')
})
test('ask_user uses the current session and turn and returns answers', async () => {
  const ask = vi.spyOn(deps.questions, 'ask').mockResolvedValue({ '?': 'A' })
  const questions = [
    { question: '?', options: [{ label: 'A' }, { label: 'B' }] },
  ]
  expect(JSON.parse((await run('ask_user', { questions })).text)).toEqual({
    answers: { '?': 'A' },
    skipped: [],
    note: 'For each skipped question, proceed with the default you stated.',
  })
  expect(ask).toHaveBeenCalledWith(
    'chat',
    2,
    questions,
    expect.any(AbortSignal),
  )
})

test('a failed post-write check keeps the applied result', async () => {
  await writeFile(join(root, 'demos/chat/example.tsx'), 'hello')
  vi.mocked(deps.check).mockRejectedValue(new Error('checker offline\ndetail'))
  const result = await run('delete_file', { path: 'example.tsx' })
  expect(result.isError).not.toBe(true)
  expect(result.text).toContain('deleted example.tsx')
  expect(result.text).toContain(
    'preview: the check itself failed (checker offline). Call check_preview again.',
  )
  expect(result.text).toContain(ERROR_REMINDER)
})

test('MCP text results preserve the capped head, omitted count and tail', async () => {
  const file = 'x'.repeat(40000)
  vi.mocked(deps.shoot).mockResolvedValue({
    files: [file],
    pngs: [Buffer.from('png')],
    dropped: 0,
  })
  expect((await run('screenshot')).text).toBe(
    `saved screenshot ${'x'.repeat(1007)}\n[… 7266 chars truncated …]\n${'x'.repeat(31727)}; 0 tiles dropped`,
  )
})

test('screenshot full returns every tile to vision models', async () => {
  vi.mocked(deps.shoot).mockResolvedValue({
    files: ['shot-1.png', 'shot-2.png'],
    pngs: [Buffer.from('first'), Buffer.from('second')],
    dropped: 2,
  })
  const result = await run('screenshot', { full: true })
  expect(deps.shoot).toHaveBeenCalledWith('chat', { full: true, lint: true })
  expect(result.images).toEqual(
    ['first', 'second'].map((value) => ({
      type: 'image',
      mimeType: 'image/png',
      data: Buffer.from(value).toString('base64'),
    })),
  )
  expect(result.text).toContain('shot-1.png')
  expect(result.text).toContain('shot-2.png')
  expect(result.text).toContain('2 tiles dropped')
})

test('screenshot passes scrollTo and keeps all tile references for non-vision models', async () => {
  vi.mocked(deps.shoot).mockResolvedValue({
    files: ['shot-1.png', 'shot-2.png'],
    pngs: [Buffer.from('first'), Buffer.from('second')],
    dropped: 0,
  })
  deps.vision = () => false
  const result = await run('screenshot', { scrollTo: '[data-test=far]' })
  expect(deps.shoot).toHaveBeenCalledWith('chat', {
    scrollTo: '[data-test=far]',
    lint: true,
  })
  expect(result.images).toEqual([])
  expect(result.text).toContain('cannot see images')
  expect(result.text).toContain('shot-1.png')
  expect(result.text).toContain('shot-2.png')
  expect(result.text).toContain('0 tiles dropped')
})

test('ask_user stays open until the first write, even on attachment turns', async () => {
  const { ChatStore } = await import('../../server/chats/store.ts')
  const store = new ChatStore(join(root, 'chats'))
  store.create({ id: 'chat', model: 'fake-1', createdAt: 1 })
  deps.askGate = (id) => askGate(store.events(id))
  const ask = vi.spyOn(deps.questions, 'ask')
  const question = {
    questions: [{ question: '?', options: [{ label: 'A' }, { label: 'B' }] }],
  }
  const end = {
    type: 'tool_end' as const,
    turn: 1,
    callId: 'c1',
    content: '',
    durationMs: 1,
  }
  expect(deps.askGate!('chat')).toBeNull()
  store.append('chat', { ...end, name: 'Write', isError: true })
  expect(deps.askGate!('chat')).toBeNull()
  store.append('chat', { ...end, name: 'Edit', isError: false })
  const closed =
    'ask_user is closed: the demo already has a first version. Proceed with your best default and state it in your summary.'
  expect(deps.askGate!('chat')).toBe(closed)
  expect(await run('ask_user', question)).toMatchObject({
    isError: true,
    text: closed,
  })
  expect(ask).not.toHaveBeenCalled()
  store.update('chat', { turns: 2 })
  store.append('chat', {
    type: 'user',
    turn: 2,
    text: '',
    steered: false,
    attachments: [{ id: 'a', name: 'note.txt' }],
  })
  expect(deps.askGate!('chat')).toBe(closed)
})

test('ask_user returns multi choices, free text, skipped question names and the default note', async () => {
  const questions = ['Multi?', 'Other?', 'Skip?'].map((question) => ({
    question,
    options: [{ label: 'A' }, { label: 'B' }],
    default: 'A',
    multi: question === 'Multi?',
  }))
  const answers = { 'Multi?': ['A', 'B'], 'Other?': 'Custom text' }
  vi.spyOn(deps.questions, 'ask').mockResolvedValue(answers)
  expect(JSON.parse((await run('ask_user', { questions })).text)).toEqual({
    answers,
    skipped: ['Skip?'],
    note: 'For each skipped question, proceed with the default you stated.',
  })
})

test('ask_user timeout returns every question as skipped without a tool error', async () => {
  deps.questions = new QuestionBroker({ emit: () => {}, timeoutMs: 1 })
  const questions = [
    { question: '?', options: [{ label: 'A' }, { label: 'B' }] },
  ]
  const result = await run('ask_user', { questions })
  expect(result.isError).not.toBe(true)
  expect(JSON.parse(result.text)).toEqual({
    answers: {},
    skipped: ['?'],
    note: 'For each skipped question, proceed with the default you stated.',
  })
})

test('read_attachment returns an image to vision models and an error otherwise', async () => {
  const a = {
    id: 'picture',
    name: 'wrong.txt',
    kind: 'image' as const,
    size: 12,
    addedAt: 1,
    announcedTurn: null,
  }
  const file = join(root, 'picture')
  deps.attachmentsOf = () => [a]
  deps.attachmentFile = () => file
  for (const [bytes, mimeType] of [
    [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), 'image/png'],
    [Buffer.from([255, 216, 255]), 'image/jpeg'],
    [Buffer.from('RIFF1234WEBP'), 'image/webp'],
  ] as const) {
    await writeFile(file, bytes)
    expect((await run('read_attachment', { id: a.id })).images).toEqual([
      { type: 'image', mimeType, data: bytes.toString('base64') },
    ])
  }
  deps.vision = () => false
  expect(await run('read_attachment', { id: a.id })).toMatchObject({
    isError: true,
    images: [],
    text: expect.stringContaining('cannot see images'),
  })
  deps.vision = () => true
  await writeFile(file, 'not an image')
  expect(await run('read_attachment', { id: a.id })).toMatchObject({
    isError: true,
    images: [],
  })
})

test('read_attachment returns prepared text with its head and refuses unknown ids', async () => {
  const prepared = join(root, 'prepared')
  await mkdir(prepared)
  deps.preparedOf = () => prepared
  deps.attachmentsOf = () =>
    ['text', 'table', 'pdf'].map((kind) => ({
      id: kind,
      kind: kind as 'text' | 'table' | 'pdf',
      name: `${kind}.source`,
      size: 1,
      addedAt: 1,
      announcedTurn: null,
    }))
  const text = 'HEAD' + 'x'.repeat(40000) + 'TAIL'
  for (const id of ['text', 'table', 'pdf']) {
    await writeFile(join(prepared, `${id}.txt`), text)
    const output = await run('read_attachment', { id })
    expect(output.isError).not.toBe(true)
    expect(output.text).toBe(
      `${text.slice(0, 32768)}\n[cut: ${text.length - 32768} more characters]`,
    )
    expect(output.images).toEqual([])
  }
  for (const id of ['missing', '../text', '/text', 'a\0b'])
    expect(await run('read_attachment', { id })).toMatchObject({
      isError: true,
      text: `attachment ${id} is not in this chat`,
    })
})

test('read_attachment reads a swagger index and reports a missing index', async () => {
  const prepared = join(root, 'prepared')
  await mkdir(prepared)
  deps.preparedOf = () => prepared
  deps.attachmentsOf = () => [
    {
      id: 'api',
      kind: 'swagger',
      name: 'api.yaml',
      size: 1,
      addedAt: 1,
      announcedTurn: null,
    },
  ]
  expect(await run('read_attachment', { id: 'api' })).toMatchObject({
    isError: true,
    text: expect.stringContaining('index is missing'),
  })
  await writeFile(join(prepared, 'api.index.txt'), 'GET /items listItems')
  expect(await run('read_attachment', { id: 'api' })).toMatchObject({
    text: 'GET /items listItems',
  })
})

test('read_attachment returns a figma outline and its PNG only with vision', async () => {
  const prepared = join(root, 'prepared')
  await mkdir(prepared)
  deps.preparedOf = () => prepared
  deps.attachmentsOf = () => [
    {
      id: 'frame',
      kind: 'figma',
      name: 'Frame',
      size: 1,
      addedAt: 1,
      announcedTurn: null,
    },
  ]
  deps.attachmentFile = () => join(root, 'frame.png')
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  await writeFile(join(prepared, 'frame.txt'), 'Frame\n  Title')
  await writeFile(join(root, 'frame.png'), png)
  expect(await run('read_attachment', { id: 'frame' })).toMatchObject({
    text: 'Frame\n  Title',
    images: [
      { type: 'image', mimeType: 'image/png', data: png.toString('base64') },
    ],
  })
  deps.vision = () => false
  expect(await run('read_attachment', { id: 'frame' })).toMatchObject({
    text: 'Frame\n  Title',
    images: [],
  })
})

test('read_attachment refuses prepared symlinks outside its chat', async () => {
  const { symlink } = await import('node:fs/promises')
  const prepared = join(root, 'prepared')
  await mkdir(prepared)
  deps.preparedOf = () => prepared
  deps.attachmentsOf = () => [
    {
      id: 'brief',
      kind: 'text',
      name: 'brief.txt',
      size: 1,
      addedAt: 1,
      announcedTurn: null,
    },
  ]
  await writeFile(join(root, 'secret'), 'private')
  await symlink(join(root, 'secret'), join(prepared, 'brief.txt'))
  expect(await run('read_attachment', { id: 'brief' })).toMatchObject({
    isError: true,
    text: expect.stringContaining('outside'),
  })
})

async function swaggerAttachments(names = ['one']) {
  const entries = names.map((id) => ({
    id,
    name: `${id}.yaml`,
    kind: 'swagger' as const,
    size: 1,
    addedAt: 1,
    announcedTurn: null,
  }))
  for (const a of entries) {
    await writeFile(
      join(root, a.name),
      await readFile('tests/fixtures/specs/openapi3.yaml'),
    )
  }
  deps.attachmentsOf = () => entries
  deps.attachmentFile = (_id, a) => join(root, a.name)
  return entries
}

test('api_spec returns one operation, one schema or one tag', async () => {
  await swaggerAttachments()
  const operation = await run('api_spec', { operation: 'listVouchers' })
  expect(operation.isError).not.toBe(true)
  expect(JSON.parse(operation.text)).toMatchObject({
    method: 'GET',
    path: '/vouchers',
    parameters: expect.arrayContaining([
      expect.objectContaining({ name: 'limit', schema: { type: 'integer' } }),
    ]),
  })
  expect(
    JSON.parse((await run('api_spec', { schema: 'Voucher' })).text).properties
      .discountAmount,
  ).toEqual({ type: 'number' })
  expect((await run('api_spec', { tag: 'Vouchers' })).text).toContain(
    'listVouchers',
  )
  expect(
    (await run('api_spec', { operation: 'get /vouchers/{id}' })).isError,
  ).not.toBe(true)
  expect(operation.text).not.toContain('openapi')
  expect(deps.check).not.toHaveBeenCalled()
})

test('api_spec errors with attachment ids when a name is in two specs', async () => {
  await swaggerAttachments(['one', 'two'])
  for (const query of [
    { operation: 'listVouchers' },
    { schema: 'Voucher' },
    { tag: 'Vouchers' },
  ]) {
    const result = await run('api_spec', query)
    expect(result.isError).toBe(true)
    expect(result.text).toContain('one')
    expect(result.text).toContain('two')
    expect(
      (await run('api_spec', { ...query, attachment: 'two' })).isError,
    ).not.toBe(true)
  }
})

test('api_spec rejects empty, multiple, missing and foreign queries', async () => {
  await swaggerAttachments()
  for (const query of [
    {},
    { attachment: 'one' },
    { operation: 'listVouchers', schema: 'Voucher' },
    { operation: '' },
    { schema: 'missing' },
    { operation: 'missing' },
    { tag: 'missing' },
    { schema: 'Voucher', attachment: '../one' },
    { schema: 'Voucher', attachment: 'foreign' },
  ]) {
    const { isError } = await run('api_spec', query)
    expect({ query, isError }).toEqual({ query, isError: true })
  }
  deps.attachmentsOf = () => []
  expect((await run('api_spec', { schema: 'Voucher' })).isError).toBe(true)
})

test('api_spec reads the current spec and reports unreadable attachments without exposing raw data', async () => {
  await swaggerAttachments()
  expect((await run('api_spec', { schema: 'Voucher' })).isError).not.toBe(true)
  await writeFile(join(root, 'one.yaml'), 'RAW_SPEC_ONLY invalid yaml: [')
  const result = await run('api_spec', { schema: 'Voucher' })
  expect(result.isError).toBe(true)
  expect(result.text).toContain('one')
  expect(result.text).not.toContain('RAW_SPEC_ONLY')
})

test('ask_user passes invalid counts through its schema and returns broker fixes', async () => {
  const server = sketchMcpServer('chat', deps).instance as unknown as {
    _registeredTools: Record<
      string,
      { inputSchema: { parse(input: unknown): unknown } }
    >
  }
  const question = { question: '?', options: [{ label: 'A' }, { label: 'B' }] }
  for (const [questions, message] of [
    [[], 'ask at least 1 question'],
    [Array(4).fill(question), 'ask at most 3 questions; drop 1'],
    [
      [question, { question: 'Other?', options: [{ label: 'A' }] }],
      'question 2 has 1 option; give 2 to 6 options, or drop the question',
    ],
    [
      [{ ...question, options: Array(7).fill({ label: 'A' }) }],
      'question 1 has 7 options; give 2 to 6 options, or drop the question',
    ],
  ] as const) {
    expect(
      server._registeredTools.ask_user.inputSchema.parse({ questions }),
    ).toEqual({
      questions,
    })
    expect(await run('ask_user', { questions })).toMatchObject({
      isError: true,
      text: message,
    })
  }
  expect(() =>
    server._registeredTools.ask_user.inputSchema.parse({ questions: 'wrong' }),
  ).toThrow('expected array, received string')
  expect(() =>
    server._registeredTools.ask_user.inputSchema.parse({
      questions: [{ question: '?', options: [{ label: 42 }] }],
    }),
  ).toThrow('expected string, received number')
})

test('check_preview and screenshot take a route, with a guessed id for a parameter', async () => {
  await run('check_preview', { route: '/stock/list' })
  expect(deps.check).toHaveBeenLastCalledWith('chat', {
    view: undefined,
    route: '/stock/list',
  })
  await run('check_preview', { route: '/stock/$id' })
  expect(deps.check).toHaveBeenLastCalledWith('chat', {
    view: undefined,
    route: '/stock/1',
  })
  await run('check_preview', { view: true })
  expect(deps.check).toHaveBeenLastCalledWith('chat', {
    view: true,
    sweep: true,
  })
  await run('screenshot', { route: '/stock/$id/info' })
  expect(deps.shoot).toHaveBeenLastCalledWith('chat', {
    route: '/stock/1/info',
    lint: true,
  })
})

test('screenshot appends the preview report of the page it captured', async () => {
  vi.mocked(deps.shoot).mockResolvedValue({
    files: ['shot.png'],
    pngs: [Buffer.from('png')],
    dropped: 0,
    report: {
      ok: false,
      buildErrors: [],
      runtimeErrors: ['detail crashed'],
      consoleErrors: [],
      timedOut: false,
      empty: false,
      route: '/stock/1',
      unchecked: ['/stock/list'],
    },
  })
  const text = (await run('screenshot', { route: '/stock/1' })).text
  expect(text).toContain('saved screenshot shot.png')
  expect(text).toContain('preview: errors.')
  expect(text).toContain('detail crashed')
  expect(text).toContain('checked /stock/1 only; not checked: /stock/list')
})
