// ravand_find: recipes, exports, fields and page ideas for a need, in English, Persian or Finglish.
import {
  fieldBindings,
  knowledge,
  STATIC_DATA_SUMMARY,
  type RavandKnowledge,
} from './knowledge.js'
import {
  createMatcher,
  fold,
  type MatchDoc,
  type Matcher,
  type MatchPhrase,
} from './match.js'
import { type Topic, TOPICS } from './topics.js'

export const SEARCH_KINDS = [
  'missing',
  'recipe',
  'export',
  'field',
  'staticData',
  'pageIdea',
  'ui',
] as const

export const NEXT_TOOLS = [
  'ravand_get_recipe',
  'ravand_get_api',
  'ravand_get_page_ideas',
  'ui_get_component',
] as const

interface SearchEntry {
  /** `missing`: Ravand has no ready part, and `note` says the way. `ui`: a @bonyad/ui component. */
  kind: (typeof SEARCH_KINDS)[number]
  id: string
  title: string
  module?: string
  summary: string
  nextTool: (typeof NEXT_TOOLS)[number]
  nextArgs: Record<string, string>
}

export interface SearchMatch extends SearchEntry {
  /** How to do it, when knowing the name is not enough. */
  note?: string
  reasons: string[]
  /** Only some words or the spelling fit: the closest candidates, not an answer. */
  weak?: boolean
}

interface SearchIndex {
  matcher: Matcher
  entries: Map<string, SearchEntry>
}

const TOPIC = 'topic:'
const indexes = new WeakMap<RavandKnowledge, SearchIndex>()

const topicPhrases = (topic: Topic, weight: number): MatchPhrase[] =>
  topic.aliases.split('|').map((text) => ({ text, weight }))

function searchIndex(k: RavandKnowledge): SearchIndex {
  const cached = indexes.get(k)
  if (cached) return cached
  const entries = new Map<string, SearchEntry>()
  const docs: MatchDoc[] = []
  const add = (
    entry: SearchEntry,
    doc: { names?: string[]; phrases?: MatchPhrase[]; text?: string } = {},
  ) => {
    entries.set(entry.id, entry)
    docs.push({
      id: entry.id,
      names: doc.names ?? [entry.id],
      text: doc.text ?? '',
      phrases: [
        ...(doc.phrases ?? []),
        // The first target is the answer; the others stay below it, in the topic's order.
        ...TOPICS.filter((topic) => !topic.missing).flatMap((topic) => {
          const place = topic.targets.indexOf(entry.id)
          return place < 0
            ? []
            : topicPhrases(topic, Math.max(1.3 - 0.1 * place, 0.7))
        }),
      ],
    })
  }

  for (const recipe of k.recipes)
    add(
      {
        kind: 'recipe',
        id: recipe.slug,
        title: recipe.title,
        summary: recipe.summary,
        nextTool: 'ravand_get_recipe',
        nextArgs: { slug: recipe.slug },
      },
      {
        names: [recipe.slug, recipe.title],
        phrases: [{ text: recipe.title }],
        text: `${recipe.summary} ${recipe.points.join(' ')}`,
      },
    )
  for (const module of k.modules)
    for (const api of module.exports) {
      // `form` and `dialog` both export FormActionsTarget: the first one is its own module.
      if (entries.has(api.name)) continue
      add(
        {
          kind: 'export',
          id: api.name,
          title: api.name,
          module: module.name,
          summary:
            api.description.split('\n\n')[0] ||
            `${api.kind} from @bonyad/ravand/${module.name}`,
          nextTool: 'ravand_get_api',
          nextArgs: { name: api.name },
        },
        {
          // `SwitchField` is `field.Switch` for people: found by its exact name only.
          phrases: /[a-z]Field$/.test(api.name)
            ? []
            : [
                {
                  text: api.name.replace(/^use(?=[A-Z])/, ''),
                  // A type stands behind the part people use.
                  weight: api.typeOnly || /^ravand/i.test(api.name) ? 0.5 : 0.9,
                },
              ],
          text: api.description,
        },
      )
    }
  for (const field of fieldBindings(k)) {
    const id = `field.${field.name}`
    add(
      {
        kind: 'field',
        id,
        title: id,
        module: 'form',
        summary:
          field.description ||
          `Form binding for ${field.uiComponent ?? field.name}`,
        nextTool: 'ravand_get_api',
        nextArgs: { name: id },
      },
      {
        names: [id, field.name],
        phrases: [
          { text: field.name, weight: 1.1 },
          { text: `${field.name} form field`, weight: 1.1 },
          { text: `${field.name} field`, weight: 1.1 },
          { text: `${field.name} form`, weight: 1.1 },
          ...(k.uiNames?.[field.uiComponent ?? ''] ?? []).map((text) => ({
            text,
            weight: 0.95,
          })),
        ],
        text: field.description,
      },
    )
  }
  add({
    kind: 'field',
    id: 'fields',
    title: 'Every field.<Name>',
    module: 'form',
    summary: 'The form bindings of @bonyad/ui inputs, with their value types.',
    nextTool: 'ravand_get_api',
    nextArgs: { name: 'fields' },
  })
  for (const idea of k.pageIdeas)
    add(
      {
        kind: 'pageIdea',
        id: `page:${idea.slug}`,
        title: `Page ideas: ${idea.title}`,
        summary: idea.summary,
        nextTool: 'ravand_get_page_ideas',
        nextArgs: { page: idea.slug },
      },
      { names: [] },
    )
  add(
    {
      kind: 'staticData',
      id: 'staticData',
      title: 'Route staticData',
      module: 'router',
      summary: k.staticData?.description || STATIC_DATA_SUMMARY,
      nextTool: 'ravand_get_api',
      nextArgs: { name: 'staticData' },
    },
    {
      names: ['staticData', 'StaticDataRouteOption'],
      text: STATIC_DATA_SUMMARY,
    },
  )
  // The components of @bonyad/ui stand behind Ravand's own parts.
  for (const [name, phrases] of Object.entries(k.uiNames ?? {}))
    add(
      {
        kind: 'ui',
        id: `ui:${name}`,
        title: `@bonyad/ui/${name}`,
        summary: 'A component of @bonyad/ui, on the bonyad-ui server.',
        nextTool: 'ui_get_component',
        nextArgs: { name },
      },
      {
        names: [],
        phrases: [name.replaceAll('-', ' '), ...phrases].map((text) => ({
          text,
          weight: 0.75,
        })),
      },
    )
  TOPICS.forEach((topic, i) => {
    if (topic.missing)
      docs.push({
        id: `${TOPIC}${i}`,
        names: [],
        phrases: topicPhrases(topic, 1.35),
      })
  })
  const index = {
    matcher: createMatcher(k.words ?? knowledge().words, docs),
    entries,
  }
  indexes.set(k, index)
  return index
}

/** The note of the topic a query is about, for the answer it leads with: the best phrase decides. */
function noteFor(matcher: Matcher, id: string, phrases: string[]) {
  const key = (text: string) => matcher.words(text).join(' ')
  for (const phrase of phrases) {
    const topic = TOPICS.find(
      ({ missing, targets, aliases }) =>
        !missing &&
        targets.includes(id) &&
        aliases.split('|').some((alias) => key(alias) === key(phrase)),
    )
    if (topic) return topic.note
  }
  return undefined
}

export function searchRavand(
  k: RavandKnowledge,
  query: string,
  limit = 8,
): SearchMatch[] {
  const { matcher, entries } = searchIndex(k)
  const found = matcher.search(query)
  const top = found[0]
  const matches: SearchMatch[] = []

  if (top?.sure && top.id.startsWith(TOPIC)) {
    const topic = TOPICS[Number(top.id.slice(TOPIC.length))]!
    const targets = topic.targets.flatMap((id) => entries.get(id) ?? [])
    matches.push({
      kind: 'missing',
      id: `missing:${fold(topic.missing!).replaceAll(' ', '-')}`,
      title: `Not built in: ${topic.missing}`,
      summary: topic.note ?? 'Build it from the parts below.',
      nextTool: targets[0]!.nextTool,
      nextArgs: targets[0]!.nextArgs,
      reasons: [`fits "${top.phrases[0]}"`],
    })
    for (const entry of targets)
      matches.push({ ...entry, reasons: ['part to build it from'] })
    return matches.slice(0, limit)
  }

  const known = found.filter((match) => entries.has(match.id))
  const sure = known.filter((match) => match.sure)
  const kept = sure.length ? sure : known.slice(0, 3)
  const enough = (kept[0]?.score ?? 0) * (sure.length ? 0.45 : 0.6)
  for (const match of kept) {
    if (match.score < enough || matches.length >= limit) break
    const entry = entries.get(match.id)!
    const note =
      sure.length && !matches.length
        ? noteFor(matcher, entry.id, match.phrases)
        : undefined
    matches.push({
      ...entry,
      ...(note ? { note } : {}),
      reasons: match.phrases.length
        ? match.phrases.slice(0, 2).map((phrase) => `fits "${phrase}"`)
        : ['only some words fit'],
      ...(match.sure ? {} : { weak: true }),
    })
  }
  return matches
}
