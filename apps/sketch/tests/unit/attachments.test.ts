import type { AnyFn } from '../mock-types.ts'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterAll, beforeEach, expect, test, vi } from 'vitest'

const state = mkdtempSync(join(tmpdir(), 'sketch-attachments-'))
vi.stubEnv('SKETCH_STATE_DIR', state)
const {
  MAX_ATTACHMENT_BYTES,
  AttachmentError,
  addAttachment,
  attachmentPath,
  detectKind,
  imageMimeType,
  validAttachmentId,
  filesDir,
  listAttachments,
  markAnnounced,
  preparedDir,
  removeAttachment,
  safeName,
} = await import('../../server/inputs/attachments.ts')
const bytes = (text: string) => new TextEncoder().encode(text)
const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
const options = { vision: true, prepare: async () => {} }

beforeEach(() => {
  rmSync(join(state, 'chats'), { recursive: true, force: true })
})
afterAll(() => {
  vi.unstubAllEnvs()
  rmSync(state, { recursive: true, force: true })
})

test('detectKind accepts each type and refuses plain json and unknown files', () => {
  for (const [name, content, kind] of [
    ['api.yaml', bytes('openapi: 3.0.0'), 'swagger'],
    ['api.yml', bytes('# spec\nswagger: "2.0"'), 'swagger'],
    ['api.json', bytes('{"openapi":"3.0.0"}'), 'swagger'],
    ['api.json', bytes('{"swagger":"2.0"}'), 'swagger'],
    ['picture.bin', png, 'image'],
    ['picture.jpg', Uint8Array.from([255, 216, 255]), 'image'],
    ['picture.webp', bytes('RIFF1234WEBP'), 'image'],
    ['sheet.csv', bytes('a,b'), 'table'],
    ['sheet.xlsx', bytes('sheet'), 'table'],
    ['notes.md', bytes('# notes'), 'text'],
    ['notes.TXT', bytes('notes'), 'text'],
    ['document.bin', bytes('%PDF-1.4'), 'pdf'],
    ['plain.json', bytes('{}'), null],
    ['broken.json', bytes('{'), null],
    ['array.json', bytes('[{"openapi":"3"}]'), null],
    ['nested.yaml', bytes('info:\n  openapi: 3'), null],
    ['fake.png', bytes('not an image'), null],
    ['unknown.zip', bytes('data'), null],
  ] as const)
    expect(detectKind(name, content)).toBe(kind)
})

test('safeName keeps Persian letters and strips path parts', () => {
  expect(safeName('../../گزارش ماه.xlsx')).toBe('گزارش_ماه.xlsx')
  expect(safeName('a\\b\\notes.txt')).toBe('notes.txt')
  expect(safeName('')).toBeTruthy()
  expect(safeName('..')).not.toBe('..')
  expect(safeName('a'.repeat(200))).toHaveLength(100)
  expect(safeName('a\0?*.txt')).toBe('a___.txt')
})

test('two uploads with one name are stored apart', async () => {
  const name = '../../گزارش ماه.txt'
  const first = await addAttachment(
    'chat',
    { name, bytes: bytes('first') },
    options,
  )
  const second = await addAttachment(
    'chat',
    { name, bytes: bytes('second') },
    options,
  )
  expect(first).toMatchObject({
    name,
    size: 5,
    kind: 'text',
    announcedTurn: null,
  })
  expect(first.addedAt).toBeGreaterThan(0)
  expect(first.id).not.toBe(second.id)
  expect(dirname(attachmentPath('chat', first))).toBe(filesDir('chat'))
  expect(attachmentPath('chat', first)).toBe(
    join(filesDir('chat'), `${first.id}-گزارش_ماه.txt`),
  )
  expect(readFileSync(attachmentPath('chat', first), 'utf8')).toBe('first')
  expect(readFileSync(attachmentPath('chat', second), 'utf8')).toBe('second')
  expect(listAttachments('chat')).toEqual([first, second])
  expect(readdirSync(join(state, 'chats/chat'))).not.toContain(
    'attachments.json.tmp',
  )
  markAnnounced('chat', [first.id], 3)
  expect(listAttachments('chat').map((a) => a.announcedTurn)).toEqual([3, null])
  expect(listAttachments('missing')).toEqual([])
})

test('a file over 10 MB is refused', async () => {
  await expect(
    addAttachment(
      'chat',
      { name: 'large.txt', bytes: new Uint8Array(MAX_ATTACHMENT_BYTES + 1) },
      options,
    ),
  ).rejects.toMatchObject({
    code: 'too_large',
    message: 'حجم فایل بیشتر از ۱۰ مگابایت است.',
  })
  expect(existsSync(filesDir('chat'))).toBe(false)
})

test('unsupported files are refused before preparation', async () => {
  const prepare = vi.fn<AnyFn>()
  await expect(
    addAttachment(
      'chat',
      { name: 'data.json', bytes: bytes('{}') },
      { vision: true, prepare },
    ),
  ).rejects.toMatchObject({
    code: 'unsupported',
    message: 'این نوع فایل پشتیبانی نمی‌شود.',
  })
  expect(prepare).not.toHaveBeenCalled()
})

test('an image without vision is refused', async () => {
  await expect(
    addAttachment(
      'chat',
      { name: 'image.png', bytes: png },
      { ...options, vision: false },
    ),
  ).rejects.toMatchObject({
    code: 'no_vision',
    message: 'مدل این گفتگو تصویر را نمی‌بیند؛ تصویر اضافه نشد.',
  })
})

test('a failed prepare removes the file and throws unreadable', async () => {
  await expect(
    addAttachment(
      'chat',
      { name: 'broken.txt', bytes: bytes('data') },
      {
        vision: true,
        async prepare(a, src) {
          expect(readFileSync(src, 'utf8')).toBe('data')
          mkdirSync(preparedDir('chat'), { recursive: true })
          writeFileSync(join(preparedDir('chat'), `${a.id}.txt`), 'partial')
          writeFileSync(join(preparedDir('chat'), `${a.id}.index.json`), '{}')
          writeFileSync(join(preparedDir('chat'), 'other.txt'), 'keep')
          throw new Error('failed')
        },
      },
    ),
  ).rejects.toMatchObject({ code: 'unreadable', message: 'فایل خوانده نشد.' })
  expect(readdirSync(filesDir('chat'))).toEqual([])
  expect(readdirSync(preparedDir('chat'))).toEqual(['other.txt'])
  expect(listAttachments('chat')).toEqual([])
})

test('a prepare AttachmentError is preserved', async () => {
  const error = new AttachmentError('figma', 'test failure')
  await expect(
    addAttachment(
      'chat',
      { name: 'notes.txt', bytes: bytes('data') },
      {
        vision: true,
        async prepare() {
          throw error
        },
      },
    ),
  ).rejects.toBe(error)
  expect(readdirSync(filesDir('chat'))).toEqual([])
})

test('remove deletes the file, its prepared outputs and the entry', async () => {
  const a = await addAttachment(
    'chat',
    { name: 'notes.txt', bytes: bytes('data') },
    options,
  )
  mkdirSync(preparedDir('chat'), { recursive: true })
  for (const suffix of ['.txt', '.index.json', '.png'])
    writeFileSync(join(preparedDir('chat'), a.id + suffix), 'data')
  writeFileSync(join(preparedDir('chat'), 'keep.txt'), 'data')
  expect(await removeAttachment('chat', a.id)).toBe(true)
  expect(existsSync(attachmentPath('chat', a))).toBe(false)
  expect(readdirSync(preparedDir('chat'))).toEqual(['keep.txt'])
  expect(listAttachments('chat')).toEqual([])
  expect(await removeAttachment('chat', a.id)).toBe(false)
})

test('client paths cannot escape the chat or attachment folders', async () => {
  expect(() => filesDir('../escape')).toThrow('invalid session id')
  for (const id of ['../escape', '/absolute', 'bad\0id', '..', 'a/b']) {
    await expect(removeAttachment('chat', id)).rejects.toThrow(
      'invalid attachment id',
    )
    expect(() =>
      attachmentPath('chat', {
        id,
        name: 'notes.txt',
        kind: 'text',
        size: 1,
        addedAt: 0,
        announcedTurn: null,
      }),
    ).toThrow('invalid attachment id')
  }
})

test('image signatures require their complete bytes, not their extension', () => {
  expect(imageMimeType(png)).toBe('image/png')
  expect(imageMimeType(Uint8Array.from([255, 216, 255]))).toBe('image/jpeg')
  expect(imageMimeType(bytes('RIFF1234WEBP'))).toBe('image/webp')
  for (const invalid of [
    png.slice(0, 7),
    bytes('RIFFWEBP'),
    bytes('RIFF1234WAVE'),
    new Uint8Array(),
  ])
    expect(imageMimeType(invalid)).toBeNull()
})

test('attachment ids retain the same allowed characters and length boundaries', () => {
  for (const id of ['a', 'A0_-', '0' + '_'.repeat(127)])
    expect(validAttachmentId(id)).toBe(true)
  for (const id of [
    '',
    '-a',
    '_a',
    '.a',
    'a'.repeat(129),
    'a/b',
    '../a',
    'a.b',
    'a\0b',
  ])
    expect(validAttachmentId(id)).toBe(false)
})
