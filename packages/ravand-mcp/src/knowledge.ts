import { readFileSync } from 'node:fs'

export interface RavandExport {
  name: string
  module: string
  kind: string
  typeOnly: boolean
  description: string
  examples: string[]
  signature?: string
  file?: string
}

export interface RavandRecipe {
  slug: string
  title: string
  summary: string
  demoPath?: string
  points: string[]
  files: { path: string; code: string }[]
}

export interface RavandKnowledge {
  package: string
  version: string
  description: string
  rules: string[]
  modules: {
    name: string
    importPath: string
    summary: string
    exports: RavandExport[]
  }[]
  recipes: RavandRecipe[]
  guidelines: string
  docs: Record<string, string>
}

let cached: RavandKnowledge | undefined

/** `data/knowledge.json`, built from the repo by `tooling/knowledge` (src/ and dist/ sit next to data/). */
export function knowledge(): RavandKnowledge {
  cached ??= JSON.parse(
    readFileSync(new URL('../data/knowledge.json', import.meta.url), 'utf8'),
  ) as RavandKnowledge
  return cached
}
