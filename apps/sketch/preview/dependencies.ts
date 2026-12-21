import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { RAVAND_DIR, UI_DIR } from '../server/paths.ts'

// Runtime entry points demos and the preview frame use, prebundled up front. A dependency Vite
// only meets while a demo loads makes it optimize again and reload, and pages caught in between
// get a second copy of React ("Invalid hook call").
const direct = [
  '@tabler/icons-react',
  '@tanstack/charts',
  '@tanstack/charts/polar',
  '@tanstack/charts/react',
  '@tanstack/charts/react/tooltip',
  '@tanstack/charts/scales/band',
  '@tanstack/charts/scales/linear',
  '@tanstack/charts/scales/ordinal',
  '@tanstack/charts/scales/point',
  '@tanstack/charts/scales/time',
  '@tanstack/charts/tooltip',
  '@tanstack/react-form',
  '@tanstack/react-hotkeys',
  '@tanstack/react-query',
  '@tanstack/react-router',
  '@tanstack/react-table',
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-dev-runtime',
  'react/jsx-runtime',
  'sonner',
  'tailwind-variants',
  'zod',
]

const IMPORT =
  /^\s*(?:import|export)\s+(?!type\b)[^'"]*?from\s+['"]([^'"]+)['"]/gm

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) &&
      !/\.(test|stories)\.tsx?$/.test(entry.name)
      ? [path]
      : []
  })
}

// Every bare package @bonyad/ui and @bonyad/ravand import from their source, named through the
// package that depends on it (`@bonyad/ui > @tanstack/charts`), since the app may not depend on it itself.
function packageImports(name: string, dir: string): string[] {
  const found = new Set<string>()
  for (const file of sourceFiles(join(dir, 'src')))
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(IMPORT))
      if (
        !/^(?:\.|@\/|@bonyad\/|node:)/.test(specifier!) &&
        !direct.includes(specifier!)
      )
        found.add(`${name} > ${specifier}`)
  return [...found].sort()
}

export const previewDependencies = [
  ...direct,
  ...packageImports('@bonyad/ui', UI_DIR),
  ...packageImports('@bonyad/ravand', RAVAND_DIR),
]
