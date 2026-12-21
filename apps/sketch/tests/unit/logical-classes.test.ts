import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

const SHELL = fileURLToPath(new URL('../../src', import.meta.url))
// Anchored on a class start, so slide-in-from-left-2 does not match.
const PHYSICAL =
  /(?:^|[\s"'`:])(?<!(?:rtl|ltr):)(?:ml|mr|pl|pr|left|right)-[\w[]|\btext-(?:left|right)\b/
// Classes scoped to a physical side (data-[side=left]:…, data-side=right) name a placement, not a direction.
const SIDE_SCOPED = /\S*data-(?:\[side=[^\]]*\]|side=)\S*/g

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path)
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : []
  })
}

test('shell uses logical direction classes only', () => {
  const hits: string[] = []
  for (const file of files(SHELL))
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (PHYSICAL.test(line.replace(SIDE_SCOPED, '')))
          hits.push(`${relative(SHELL, file)}:${i + 1}: ${line.trim()}`)
      })
  expect(hits).toEqual([])
})
