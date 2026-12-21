import { describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'

import { prepareText } from '../../server/inputs/prepare.ts'
import { cutHead } from '../../server/inputs/text.ts'

const encode = (text: string) => new TextEncoder().encode(text)
const rows = [
  ['name', 'quantity'],
  ...Array.from({ length: 30 }, (_, i) => [`item-${i + 1}`, i + 1]),
]
const preview = rows
  .slice(0, 21)
  .map((row) => row.join(','))
  .join('\n')

const textPdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 50 >>
stream
BT /F1 12 Tf 72 712 Td (sketch pdf fixture) Tj ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
trailer
<< /Root 1 0 R /Size 6 >>
%%EOF`

const emptyPdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << >> /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 0 >>
stream
endstream
endobj
trailer
<< /Root 1 0 R /Size 5 >>
%%EOF`

describe('prepareText', () => {
  it('xlsx becomes header plus 20 rows with counts', async () => {
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.aoa_to_sheet(rows),
      'Inventory',
    )
    XLSX.utils.book_append_sheet(
      book,
      XLSX.utils.aoa_to_sheet([['ignored']]),
      'Archive',
    )
    const bytes = XLSX.write(book, { type: 'array', bookType: 'xlsx' })
    expect(await prepareText('table', new Uint8Array(bytes))).toBe(
      `${preview}\nrows: 30, columns: 2\nother sheets: Archive`,
    )
  })

  it('csv likewise', async () => {
    const csv = rows.map((row) => row.join(',')).join('\n')
    expect(await prepareText('table', encode(csv))).toBe(
      `${preview}\nrows: 30, columns: 2`,
    )
  })

  it('long text keeps its head and says how much was cut', async () => {
    const text = 'head' + 'x'.repeat(60_000) + 'tail'
    expect(await prepareText('text', encode(text))).toBe(
      `${text.slice(0, 60_000)}\n[cut: 8 more characters]`,
    )
  })

  it('decodes UTF-8 text without changing short content', async () => {
    const text = '# Brief\nCafé — ✓\n'
    expect(await prepareText('text', encode(text))).toBe(text)
  })

  it('a pdf yields its text', async () => {
    expect((await prepareText('pdf', encode(textPdf))).trim()).toBe(
      'sketch pdf fixture',
    )
  })

  it('a textless pdf says so', async () => {
    expect(await prepareText('pdf', encode(emptyPdf))).toBe(
      'This PDF has no extractable text (scanned?).',
    )
  })

  it('propagates invalid PDF errors', async () => {
    await expect(prepareText('pdf', encode('not a PDF'))).rejects.toThrow(
      'Invalid PDF structure.',
    )
  })

  it('caps prepared sheet text', async () => {
    const csv = `name\n${'x'.repeat(60_100)}`
    expect(await prepareText('table', encode(csv))).toBe(
      `name\n${'x'.repeat(59_995)}\n[cut: 125 more characters]`,
    )
  })
})

describe('cutHead', () => {
  it('leaves text at or below the limit unchanged', () => {
    expect(cutHead('')).toBe('')
    expect(cutHead('abcd', 4)).toBe('abcd')
    expect(cutHead('a'.repeat(60_000))).toBe('a'.repeat(60_000))
  })

  it('keeps the requested head and reports the exact omitted length', () => {
    expect(cutHead('abcdef', 4)).toBe('abcd\n[cut: 2 more characters]')
    expect(cutHead('abc', 0)).toBe('\n[cut: 3 more characters]')
  })
})
