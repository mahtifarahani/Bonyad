import { mkdir, writeFile } from 'node:fs/promises'

import { extractText } from 'unpdf'
import * as XLSX from 'xlsx'

import {
  addAttachment,
  AttachmentError,
  preparedDir,
  preparedFieldsPath,
  preparedIndexPath,
  preparedTextPath,
} from './attachments.ts'
import { formatIndex, indexSpec, loadSpec, schemaFields } from './swagger.ts'
import { cutHead } from './text.ts'

export async function prepareText(
  kind: 'table' | 'text' | 'pdf',
  bytes: Uint8Array,
): Promise<string> {
  if (kind === 'text') return cutHead(new TextDecoder().decode(bytes))
  if (kind === 'pdf') {
    const { text } = await extractText(new Uint8Array(bytes), {
      mergePages: true,
    })
    return text.trim()
      ? cutHead(text)
      : 'This PDF has no extractable text (scanned?).'
  }

  const book = XLSX.read(bytes, { type: 'array', codepage: 65001 })
  const sheet = book.Sheets[book.SheetNames[0]]
  let csv = ''
  let rows = 0
  let columns = 0
  if (sheet?.['!ref']) {
    const range = XLSX.utils.decode_range(sheet['!ref'])
    rows = range.e.r - range.s.r
    columns = range.e.c - range.s.c + 1
    range.e.r = Math.min(range.e.r, range.s.r + 20)
    csv = XLSX.utils.sheet_to_csv({
      ...sheet,
      '!ref': XLSX.utils.encode_range(range),
    })
  }
  const others = book.SheetNames.slice(1)
  return cutHead(
    `${csv}\nrows: ${rows}, columns: ${columns}${others.length ? `\nother sheets: ${others.join(', ')}` : ''}`,
  )
}

export function prepareAttachment(
  id: string,
  file: { name: string; bytes: Uint8Array },
  options: { vision: boolean },
) {
  return addAttachment(id, file, {
    vision: options.vision,
    async prepare(a, src) {
      if (a.kind === 'table' || a.kind === 'text' || a.kind === 'pdf') {
        const text = await prepareText(a.kind, file.bytes)
        await mkdir(preparedDir(id), { recursive: true })
        await writeFile(preparedTextPath(preparedDir(id), a.id), text)
      }
      if (a.kind === 'swagger') {
        let spec: Record<string, unknown>
        try {
          spec = await loadSpec(src)
        } catch {
          throw new AttachmentError('unreadable', 'فایل سواگر خوانده نشد.')
        }
        const fields = schemaFields(spec)
        await mkdir(preparedDir(id), { recursive: true })
        await writeFile(
          preparedIndexPath(preparedDir(id), a.id),
          formatIndex(indexSpec(spec)),
        )
        await writeFile(
          preparedFieldsPath(preparedDir(id), a.id),
          JSON.stringify(fields),
        )
      }
    },
  })
}
