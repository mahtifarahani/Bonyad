import { readFileSync } from 'node:fs'

import type { SearchWords } from './match.js'

export interface RavandExport {
  name: string
  module: string
  kind: string
  typeOnly: boolean
  description: string
  examples: string[]
  signature?: string
  file?: string
  usedInRecipes?: string[]
  /** What it reads from the table, header, cell or form around it. */
  context?: { prefix: string; gets: string; usage: string }
}

export interface RavandFieldBinding {
  name: string
  uiComponent?: string
  uiImport?: string
  valueType?: string
  /** What the type does not say: `'yyyy-MM-dd'`. */
  valueFormat?: string
  extraProps?: string[]
  /** Where the `@bonyad/ui` component of the same name takes other props. */
  difference?: string
  description?: string
}

export interface RavandRecipeDependency {
  importPath: string
  path: string
  recipe?: string
  note?: string
  generated?: boolean
}

export interface RavandRecipe {
  slug: string
  title: string
  summary: string
  demoPath?: string
  points: string[]
  dependencies?: RavandRecipeDependency[]
  files: { path: string; code: string }[]
}

export interface RavandPageIdea {
  slug: string
  title: string
  summary: string
  body: string
}

export interface RavandKnowledge {
  package: string
  version: string
  description: string
  rules: string[]
  /** The search's vocabulary, from `tooling/knowledge/words.mjs`. */
  words: SearchWords
  /** What people call each component of @bonyad/ui, by its name. */
  uiNames?: Record<string, string[]>
  modules: {
    name: string
    importPath: string
    summary: string
    exports: RavandExport[]
  }[]
  /** Types the signatures mention without a public export. */
  types?: {
    name: string
    description: string
    signature: string
    usedBy: string[]
  }[]
  recipes: RavandRecipe[]
  /** The sections of `docs/page-ideas.md`; the first one is where to start. */
  pageIdeas: RavandPageIdea[]
  fields?: RavandFieldBinding[]
  staticData?: { signature: string; description?: string; file?: string }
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

/** Older manifests expose field bindings as form props with a source path. */
export function fieldBindings(k: RavandKnowledge): RavandFieldBinding[] {
  if (k.fields?.length)
    return k.fields.map((field) => ({
      ...field,
      name: field.name.replace(/^field\./, ''),
    }))
  return (
    k.modules.find((module) => module.name === 'form')?.exports ?? []
  ).flatMap((entry) => {
    const name = entry.file?.match(/\/fields\/([^/]+)\//)?.[1]
    return name ? [{ name, description: entry.description }] : []
  })
}

export const STATIC_DATA_SUMMARY =
  'Route metadata: title for headings and breadcrumbs, icon for navigation, permission for guard(), menu for the sidebar, and tab for TabLayout.'
