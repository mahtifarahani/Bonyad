import type { SelectionRef, TrayItem } from '../../shared/protocol'
import type { AttachmentKind } from '../../shared/protocol-inputs'
import type { IconName } from '@/components/Icon/Icon'

import { api } from '@/lib/api'

export interface ComposerChip {
  key: string
  kind: 'item' | 'file' | 'figma'
  label: string
  text?: string // the picked value, the name an item tile shows
  onRemove?(): void
  error?: string
  state?: 'uploading' | 'error' | 'done'
  fileKind?: AttachmentKind
  size?: number
  removable?: boolean
  n?: number
  note?: string
  thumb?: string
  thumbPending?: boolean
  thumbFailed?: boolean
  progress?: number
  onOpen?(): void
}

type Tint = 'pdf' | 'sheet' | 'code' | 'neutral' | 'media'

export const KINDS: Record<AttachmentKind, { icon: IconName; label: string }> =
  {
    swagger: { icon: 'braces', label: 'سواگر' },
    table: { icon: 'sheet', label: 'جدول' },
    pdf: { icon: 'file', label: 'پی‌دی‌اف' },
    image: { icon: 'image', label: 'تصویر' },
    text: { icon: 'file', label: 'متن' },
    figma: { icon: 'frame', label: 'فریم فیگما' },
  }

export const TINTS: Record<AttachmentKind, Tint> = {
  pdf: 'pdf',
  table: 'sheet',
  swagger: 'code',
  image: 'media',
  text: 'neutral',
  figma: 'neutral',
}

export const sizeText = (bytes: number, fa: (n: number) => string) =>
  bytes >= 1024 * 1024
    ? `${fa(Math.round((bytes / 1024 / 1024) * 10) / 10)} مگابایت`
    : `${fa(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`

// Display form of the model-facing label: ستون "x" becomes «x» under the word the PM saw on hover.
export const displayLabel = (
  ref: Pick<SelectionRef, 'label' | 'display' | 'hint'>,
) => {
  const [word = '', ...rest] = ref.label.split(' ')
  const shown = ref.display ?? word
  const text = rest.join(' ').replace(/^"([\s\S]*)"$/, '«$1»')
  if (!text) return shown
  const column = shown === 'سلول' && ref.hint ? ` در ستون «${ref.hint}»` : ''
  return `${shown} ${text}${column}`
}

export function fileKind(name: string): AttachmentKind {
  if (/\.(yaml|yml|json)$/i.test(name)) return 'swagger'
  if (/\.(csv|xlsx)$/i.test(name)) return 'table'
  if (/\.pdf$/i.test(name)) return 'pdf'
  if (/\.(png|jpe?g|webp)$/i.test(name)) return 'image'
  return 'text'
}

// Object URLs of images added in this page session; sent messages reuse them for thumbnails.
export const attachmentThumbs = new Map<string, string>()
export const attachmentThumb = (id: string) => attachmentThumbs.get(id)

export function trayItemTile(
  item: TrayItem,
  chatId: string | null,
): ComposerChip {
  const ref = item.selection[0]!
  return {
    key: ref.id,
    kind: 'item',
    n: item.n,
    label: displayLabel(ref),
    text: ref.text,
    note: item.note,
    thumb:
      item.shot && chatId ? api.url.snap(chatId, item.shot.snap) : undefined,
  }
}
