import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { expect, it } from 'vitest'

/**
 * Chrome rejects multi-argument `:lang(fa, ar, ...)` selector lists (Selectors Level 4), dropping
 * the entire rule in dev previews before Lightning CSS lowers it in production builds. Always
 * write `:is(:lang(fa), :lang(ar), ...)` or `:not(:lang(fa), :lang(ar), ...)` instead.
 */
const MULTI_LANG = /:lang\([^)]*,[^)]*\)/g

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

for (const file of readdirSync(import.meta.dirname).filter((name) =>
  name.endsWith('.css'),
))
  it(`avoids multi-argument :lang(a, b) lists in ${file}`, () => {
    const css = readFileSync(join(import.meta.dirname, file), 'utf8')
    expect(stripComments(css).match(MULTI_LANG) ?? []).toEqual([])
  })
