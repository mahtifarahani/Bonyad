import { readFileSync } from 'node:fs'

export interface UiComponent {
  name: string
  kind: 'shadcn' | 'addition'
  title: string
  category: string
  description: string
  importPath: string
  exports: string[]
  variants: {
    name: string
    variants: Record<string, string[]>
    defaults: Record<string, string>
  }[]
  dataSlots: string[]
  synonyms: string[]
  shadcnDocs?: string
  story?: string
  stories?: string[]
  example?: string
  examples?: string[]
  props?: string
  valueExports?: string[]
  typeExports?: string[]
  ravandField?: string
  baseUiNotes?: string[]
  compactExample?: string
  exampleNames?: string[]
  exampleSections?: Record<string, string>
  additionalExports?: {
    name: string
    signature?: string
    description?: string
  }[]
}

export interface UiHelperExport {
  name: string
  signature?: string
  description: string
  examples: string[]
}

export interface UiKnowledge {
  package: string
  version: string
  rules: string[]
  components: UiComponent[]
  locale?: UiHelperExport[]
  persian: UiHelperExport[]
  docs: Record<string, string>
}

let cached: UiKnowledge | undefined

/** `data/knowledge.json`, built from the repo by `tooling/knowledge` (src/ and dist/ sit next to data/). */
export function knowledge(): UiKnowledge {
  cached ??= JSON.parse(
    readFileSync(new URL('../data/knowledge.json', import.meta.url), 'utf8'),
  ) as UiKnowledge
  return cached
}
