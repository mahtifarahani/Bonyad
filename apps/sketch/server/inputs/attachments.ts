import type {
  AttachmentInfo,
  AttachmentKind,
} from '../../shared/protocol-inputs.ts'

import { randomBytes } from 'node:crypto'
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { basename, extname, join } from 'node:path'

import { chatDir } from '../paths.ts'

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024

export function filesDir(id: string): string {
  return join(chatDir(id), 'files')
}

export function preparedDir(id: string): string {
  return join(chatDir(id), 'prepared')
}

export function imageMimeType(
  bytes: Uint8Array,
): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  const starts = (signature: number[]) =>
    signature.every((value, i) => bytes[i] === value)
  if (starts([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png'
  if (starts([255, 216, 255])) return 'image/jpeg'
  if (
    starts([82, 73, 70, 70]) &&
    [87, 69, 66, 80].every((value, i) => bytes[i + 8] === value)
  )
    return 'image/webp'
  return null
}

export function detectKind(
  name: string,
  bytes: Uint8Array,
): AttachmentKind | null {
  const extension = extname(name).toLowerCase()
  const starts = (signature: number[]) =>
    signature.every((value, i) => bytes[i] === value)
  if (imageMimeType(bytes)) return 'image'
  if (starts([37, 80, 68, 70])) return 'pdf'
  if (extension === '.yaml' || extension === '.yml') {
    return /^(?:openapi|swagger):/m.test(new TextDecoder().decode(bytes))
      ? 'swagger'
      : null
  }
  if (extension === '.json') {
    try {
      const value = JSON.parse(new TextDecoder().decode(bytes))
      return value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        (Object.hasOwn(value, 'openapi') || Object.hasOwn(value, 'swagger'))
        ? 'swagger'
        : null
    } catch {
      return null
    }
  }
  if (extension === '.csv' || extension === '.xlsx') return 'table'
  if (extension === '.md' || extension === '.txt') return 'text'
  return null
}

export function safeName(name: string): string {
  const safe = basename(name.replaceAll('\\', '/'))
    .replace(/[^\p{L}\p{N}._-]/gu, '_')
    .slice(0, 100)
  return !safe || safe === '.' || safe === '..' ? 'file' : safe
}

export class AttachmentError extends Error {
  readonly code:
    | 'too_large'
    | 'unsupported'
    | 'no_vision'
    | 'unreadable'
    | 'figma'

  constructor(code: AttachmentError['code'], message: string) {
    super(message)
    this.name = 'AttachmentError'
    this.code = code
  }
}

export function listAttachments(id: string): AttachmentInfo[] {
  try {
    return JSON.parse(
      readFileSync(join(chatDir(id), 'attachments.json'), 'utf8'),
    )
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
}

function saveAttachments(id: string, entries: AttachmentInfo[]): void {
  const dir = chatDir(id)
  mkdirSync(dir, { recursive: true })
  const path = join(dir, 'attachments.json')
  const tmp = `${path}.${randomBytes(6).toString('hex')}.tmp`
  try {
    writeFileSync(tmp, JSON.stringify(entries))
    renameSync(tmp, path)
  } finally {
    rmSync(tmp, { force: true })
  }
}

export function validAttachmentId(id: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(id)
}

function checkAttachmentId(id: string): void {
  if (!validAttachmentId(id)) throw new Error('invalid attachment id')
}

export function preparedTextPath(dir: string, attachmentId: string): string {
  return join(dir, `${attachmentId}.txt`)
}

export function preparedIndexPath(dir: string, attachmentId: string): string {
  return join(dir, `${attachmentId}.index.txt`)
}

export function preparedFieldsPath(dir: string, attachmentId: string): string {
  return join(dir, `${attachmentId}.fields.json`)
}

export function readPreparedIndex(id: string, attachmentId: string): string {
  return readFileSync(preparedIndexPath(preparedDir(id), attachmentId), 'utf8')
}

export function readPreparedFields(id: string, attachmentId: string): string[] {
  try {
    return JSON.parse(
      readFileSync(preparedFieldsPath(preparedDir(id), attachmentId), 'utf8'),
    ) as string[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
}

export function attachmentPath(id: string, a: AttachmentInfo): string {
  checkAttachmentId(a.id)
  return join(filesDir(id), `${a.id}-${safeName(a.name)}`)
}

function removePrepared(id: string, attachmentId: string): void {
  const dir = preparedDir(id)
  let names: string[]
  try {
    names = readdirSync(dir)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
    throw error
  }
  for (const name of names) {
    if (name.startsWith(`${attachmentId}.`))
      rmSync(join(dir, name), { force: true })
  }
}

export async function addAttachment(
  id: string,
  file: { name: string; bytes: Uint8Array },
  o: {
    vision: boolean
    prepare(a: AttachmentInfo, src: string): Promise<void>
  },
): Promise<AttachmentInfo> {
  if (file.bytes.byteLength > MAX_ATTACHMENT_BYTES) {
    throw new AttachmentError('too_large', 'حجم فایل بیشتر از ۱۰ مگابایت است.')
  }
  const kind = detectKind(file.name, file.bytes)
  if (!kind)
    throw new AttachmentError('unsupported', 'این نوع فایل پشتیبانی نمی‌شود.')
  if (kind === 'image' && !o.vision) {
    throw new AttachmentError(
      'no_vision',
      'مدل این گفتگو تصویر را نمی‌بیند؛ تصویر اضافه نشد.',
    )
  }
  const info: AttachmentInfo = {
    id: randomBytes(8).toString('hex'),
    name: file.name,
    kind,
    size: file.bytes.byteLength,
    addedAt: Date.now(),
    announcedTurn: null,
  }
  const path = attachmentPath(id, info)
  mkdirSync(filesDir(id), { recursive: true })
  writeFileSync(path, file.bytes, { flag: 'wx' })
  try {
    await o.prepare(info, path)
    saveAttachments(id, [...listAttachments(id), info])
  } catch (error) {
    rmSync(path, { force: true })
    removePrepared(id, info.id)
    if (error instanceof AttachmentError) throw error
    throw new AttachmentError('unreadable', 'فایل خوانده نشد.')
  }
  return info
}

export function addFigmaAttachment(
  id: string,
  frame: {
    name: string
    outline: string
    png: Uint8Array | null
    figmaUrl: string
  },
): AttachmentInfo {
  const info: AttachmentInfo = {
    id: randomBytes(8).toString('hex'),
    name: `${frame.name}.png`,
    kind: 'figma',
    size: frame.png?.byteLength ?? Buffer.byteLength(frame.outline),
    addedAt: Date.now(),
    announcedTurn: null,
    figmaUrl: frame.figmaUrl,
  }
  if (info.size > MAX_ATTACHMENT_BYTES) {
    throw new AttachmentError('too_large', 'حجم فایل بیشتر از ۱۰ مگابایت است.')
  }
  const path = attachmentPath(id, info)
  try {
    mkdirSync(preparedDir(id), { recursive: true })
    writeFileSync(preparedTextPath(preparedDir(id), info.id), frame.outline, {
      flag: 'wx',
    })
    if (frame.png) {
      mkdirSync(filesDir(id), { recursive: true })
      writeFileSync(path, frame.png, { flag: 'wx' })
    }
    saveAttachments(id, [...listAttachments(id), info])
  } catch (error) {
    rmSync(path, { force: true })
    removePrepared(id, info.id)
    throw error
  }
  return info
}

export async function removeAttachment(
  id: string,
  attachmentId: string,
): Promise<boolean> {
  checkAttachmentId(attachmentId)
  const entries = listAttachments(id)
  const entry = entries.find((a) => a.id === attachmentId)
  if (!entry) return false
  rmSync(attachmentPath(id, entry), { force: true })
  removePrepared(id, attachmentId)
  saveAttachments(
    id,
    entries.filter((a) => a.id !== attachmentId),
  )
  return true
}

export function markAnnounced(id: string, ids: string[], turn: number): void {
  saveAttachments(
    id,
    listAttachments(id).map((a) =>
      ids.includes(a.id) ? { ...a, announcedTurn: turn } : a,
    ),
  )
}
