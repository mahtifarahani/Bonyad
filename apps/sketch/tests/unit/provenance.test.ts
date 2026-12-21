import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { expect, test } from 'vitest'

import {
  lintProvenance,
  mountedFromEntry,
} from '../../server/lint/provenance.ts'

const lint = (source: string) =>
  lintProvenance(
    'files/Page.tsx',
    source,
    new Set(['files/local.ts', 'files/styles.css']),
  )
test('imports allow preview packages, existing relative files and mini-panel only', () => {
  for (const spec of [
    '@bonyad/ui/button',
    '@bonyad/ravand/table',
    'react',
    '@tanstack/react-router',
    '@tanstack/react-hotkeys',
    '@tanstack/charts/scales/band',
    './local',
    '@/local',
    './styles.css',
    '../../../preview/mini-panel',
  ])
    expect(lint(`import '${spec}';`)).toEqual([])
  for (const spec of [
    'invented-ui',
    '@mui/material/Box',
    'react-router',
    './missing',
    '@/missing',
    '@Modules/Unknown',
    '/etc/passwd',
    '../../../../outside',
  ])
    expect(lint(`import('${spec}')`)[0]).toContain(`import '${spec}'`)
})
test('admitted package roots preserve the fixed import-policy contract', async () => {
  const { ADMITTED_PREVIEW_PACKAGES } =
    await import('../../server/lint/provenance.ts')
  const roots = [
    '@bonyad/ui',
    '@bonyad/ravand',
    '@tabler/icons-react',
    '@tanstack/charts',
    '@tanstack/react-form',
    '@tanstack/react-hotkeys',
    '@tanstack/react-query',
    '@tanstack/react-router',
    '@tanstack/react-table',
    'react',
    'react-dom',
    'sonner',
    'zod',
  ]
  expect([...ADMITTED_PREVIEW_PACKAGES].sort()).toEqual([...roots].sort())
  for (const pkg of roots)
    expect(lint(`import '${pkg}/contract-entry';`)).toEqual([])
})

test('mountedFromEntry follows relative and @/ imports from example.tsx and defaults to mounted', async () => {
  const demo = await mkdtemp(join(tmpdir(), 'sketch-mounted-'))
  const put = async (path: string, source = 'export {};') => {
    await mkdir(dirname(join(demo, path)), { recursive: true })
    await writeFile(join(demo, path), source)
  }
  try {
    expect(await mountedFromEntry(demo, 'files/Leaf.tsx')).toBe(true)
    await put(
      'example.tsx',
      "import { Page } from './files/Page';\nimport './files/styles.css';\nexport default Page;",
    )
    await put(
      'files/Page.tsx',
      "import { rows } from '@/data';\nexport const Page = () => rows;",
    )
    await put('files/data/index.ts', "export const rows = import('../Lazy');")
    await put('files/Lazy.tsx')
    await put('files/styles.css')
    await put('files/Leaf.tsx')
    await put('files/Leaf.json', '{}')
    for (const file of [
      'example.tsx',
      'files/Page.tsx',
      'files/data/index.ts',
      'files/Lazy.tsx',
    ])
      expect(await mountedFromEntry(demo, file)).toBe(true)
    expect(await mountedFromEntry(demo, 'files/styles.css')).toBe(true)
    expect(await mountedFromEntry(demo, 'files/Leaf.tsx')).toBe(false)
    expect(await mountedFromEntry(demo, 'files/Leaf.json')).toBe(false)
    await put(
      'example.tsx',
      "const pages = import.meta.glob('./files/*.tsx');\nexport default pages;",
    )
    expect(await mountedFromEntry(demo, 'files/Leaf.tsx')).toBe(true)
  } finally {
    await rm(demo, { recursive: true, force: true })
  }
})
