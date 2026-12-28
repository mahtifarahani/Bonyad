/** A single CSV cell. Numbers stay unquoted numbers; only strings are checked for formulas. */
export type CsvCell = string | number | boolean | null | undefined

/**
 * Leading characters that spreadsheet apps (Excel, LibreOffice Calc, Google Sheets) interpret as
 * formulas when found at the start of a text cell (OWASP CSV Injection).
 */
const FORMULA_START = /^[ \t]*[=+\-@\t\r]/

/**
 * Formats one CSV cell per RFC 4180 while neutralising spreadsheet formula injection on text cells.
 *
 * - Numbers (including negative numbers like `-5`) stay plain unquoted numbers so spreadsheets
 *   keep their numeric type.
 * - Text cells starting with `=`, `+`, `-`, `@`, tab or carriage return are prefixed with `'`.
 * - Text cells containing commas, quotes or line breaks are wrapped in double quotes with `"`
 *   doubled to `""`.
 */
export function escapeCsvCell(value: CsvCell): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number')
    return Number.isFinite(value) ? String(value) : ''
  if (typeof value === 'boolean') return value ? 'true' : 'false'

  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/**
 * Builds a UTF-8 CSV string with a BOM (`\uFEFF`) so Excel opens Persian and Arabic text cleanly,
 * and CRLF (`\r\n`) row separators per RFC 4180.
 */
export function buildCsv(
  headers: readonly string[],
  rows: readonly (readonly CsvCell[])[],
): string {
  const lines = [headers, ...rows].map((row) =>
    row.map(escapeCsvCell).join(','),
  )
  return `\uFEFF${lines.join('\r\n')}`
}

/** Triggers a browser download of a UTF-8 CSV file. */
export function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: readonly (readonly CsvCell[])[],
) {
  downloadBlob(
    filename,
    new Blob([buildCsv(headers, rows)], { type: 'text/csv;charset=utf-8' }),
  )
}

/** Saves a file the server made, or one built here. */
export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
