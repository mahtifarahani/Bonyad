import { createFormatters, resolveLocale } from '@bonyad/ui/lib/locale'

import { formatUnit } from './format-unit'
import { RANGES, type Range, type RangeName, resolveRange } from './range'
import type {
  LoadContext,
  ListData,
  MetricData,
  Source,
  UiAction,
} from './sources'
import { type AgentStrings, enStrings, faStrings } from './strings'

/** Blocks with the app's data. The model names a source and never writes the figures. */
const DATA_KINDS = ['stat', 'chart', 'list', 'card'] as const
/** Blocks with the model's own words, one item per line. */
const TEXT_KINDS = ['steps', 'facts', 'table', 'note'] as const
const TONES = ['info', 'success', 'warning'] as const

type DataKind = (typeof DATA_KINDS)[number]
type TextKind = (typeof TEXT_KINDS)[number]
export type BlockKind = DataKind | TextKind
export type Tone = (typeof TONES)[number]

const SOURCE_TYPE: Record<DataKind, Source['type']> = {
  stat: 'metric',
  chart: 'metric',
  list: 'list',
  card: 'card',
}

const MAX = {
  blocks: 8,
  actions: 3,
  title: 120,
  text: 2_000,
  lines: 20,
  id: 80,
}

/** One block as it is now. A plain object, so a chat can keep it in its state. */
export type UiBlock = {
  kind: BlockKind
  title?: string
  source?: string
  by?: string
  compare?: boolean
  id?: string
  tone?: Tone
  /** The model's text, split in lines, and each line in its parts. */
  lines?: string[][]
  status: 'loading' | 'ready' | 'empty' | 'error' | 'denied'
  /** What the source returned. */
  data?: unknown
}

/** What `<UiView>` draws. */
export type UiViewState = {
  title?: string
  /** The period the sources were asked for. Not set when no block has a source. */
  range?: Range
  blocks: UiBlock[]
  /** The names of the actions offered. */
  actions: string[]
}

/** What the model gets back: short, and no figure a source didn't choose to tell. */
export type UiToolResult = {
  /** How many blocks the person sees. */
  shown: number
  /** One line per block: its title, and what the model may know of it. */
  summary: string
  /** What was wrong with the call, with the values that would work. */
  problems?: string[]
}

/** A JSON Schema with no `$ref`, no unions and a bound on everything, at most three levels deep. */
export type ToolParameters = {
  type: 'object'
  properties: Record<string, unknown>
  required: string[]
  additionalProperties: false
}

export type UiToolOptions = {
  /** What the model calls it. Some hosts want `namespace.action`. */
  name?: string
  /** Raise it when the sources change and your host keeps the definition on its server. */
  version?: number
  sources?: Record<string, Source>
  actions?: Record<string, UiAction>
  /** The language of the texts, digits and calendar, as `LocaleProvider` takes it. */
  locale?: string
  currency?: string
  /** Where "today" is. Default: the browser's. */
  timeZone?: string
  /** Texts for a language other than English and Persian, or to change a few. */
  strings?: Partial<AgentStrings>
  /** A sentence or two of your own for the model: when to show UI and when not to. */
  guide?: string
}

export type RunOptions = {
  signal?: AbortSignal
  /** Called with the new view each time something loads. */
  onChange?: (view: UiViewState) => void
  /** Answer by then, even when a block still loads. It keeps loading on the page. */
  timeoutMs?: number
}

export type UiTool = {
  name: string
  version: number
  /** For the model. It lists only what this person may see. */
  description: string
  parameters: ToolParameters
  /** Checks the model's arguments, loads the data and resolves with the answer for the model. */
  run: (args: unknown, options?: RunOptions) => Promise<UiToolResult>
  /** What `<UiView>` needs to draw a view. */
  options: UiToolOptions & {
    locale: string
    strings: AgentStrings
    sources: Record<string, Source>
    actions: Record<string, UiAction>
  }
}

const isAllowed = (item: { allowed?: () => boolean }) =>
  item.allowed?.() ?? true

const allowedNames = (items: Record<string, { allowed?: () => boolean }>) =>
  Object.keys(items).filter((name) => isAllowed(items[name]!))

/** `''` and anything that isn't text are nothing; the rest is cut to its bound. */
const text = (value: unknown, max: number) =>
  typeof value === 'string' && value.trim()
    ? value.trim().slice(0, max)
    : undefined

const oneOf = <Value extends string>(
  value: unknown,
  values: readonly Value[],
): Value | undefined => values.find((item) => item === value)

/**
 * The tool that lets a model show UI in a chat. The model names what to show, your app loads the
 * data with the person's own session, and `<UiView>` draws it with Bonyad's components.
 *
 * Give `name`, `description` and `parameters` to whatever runs your model, call `run` with the
 * arguments the model sends, and give the model what `run` returns.
 *
 * @example
 * const showUi = createUiTool({
 *   locale: 'fa-IR',
 *   sources: {
 *     revenue: metric({
 *       title: 'درآمد',
 *       about: 'money from paid orders',
 *       unit: 'money',
 *       by: ['day'],
 *       load: ({ range, by, signal }) => api.revenue({ ...range, by }, { signal }),
 *     }),
 *   },
 * })
 *
 * const result = await showUi.run(call.arguments, { onChange: setView })
 * // <UiView tool={showUi} view={view} />
 */
export function createUiTool({
  name = 'show_ui',
  version = 1,
  sources = {},
  actions = {},
  locale = 'en-US',
  strings,
  ...rest
}: UiToolOptions): UiTool {
  const base = new Intl.Locale(locale).language === 'fa' ? faStrings : enStrings
  const options: UiTool['options'] = {
    ...rest,
    name,
    version,
    sources,
    actions,
    locale,
    strings: { ...base, ...strings },
  }
  const format = createFormatters(locale, { currency: rest.currency })

  /** The model's arguments as a view, and what was wrong with them. */
  function read(args: unknown): { view: UiViewState; problems: string[] } {
    const input = (args && typeof args === 'object' ? args : {}) as Record<
      string,
      unknown
    >
    const problems: string[] = []
    const asked = Array.isArray(input.blocks) ? input.blocks : []
    if (!asked.length) problems.push('`blocks` is empty: name at least one')
    if (asked.length > MAX.blocks)
      problems.push(`only the first ${MAX.blocks} blocks are shown`)

    const blocks = asked.slice(0, MAX.blocks).flatMap((item, index) => {
      const block = readBlock(item as Record<string, unknown> | null)
      if (typeof block !== 'string') return [block]
      problems.push(`block ${index + 1}: ${block}`)
      return []
    })

    const offered = allowedNames(actions)
    const chosen = (Array.isArray(input.actions) ? input.actions : []).filter(
      (action, index, all) => all.indexOf(action) === index,
    )
    const known = chosen.filter((action) => offered.includes(action))
    if (known.length < chosen.length)
      problems.push(`unknown action. Actions: ${offered.join(', ') || 'none'}`)

    const range: RangeName = oneOf(input.range, RANGES) ?? 'thisMonth'
    return {
      problems,
      view: {
        title: text(input.title, MAX.title),
        range: blocks.some((block) => block.source)
          ? resolveRange(range, {
              dateLocale: resolveLocale(locale).dateLocale,
              timeZone: rest.timeZone,
            })
          : undefined,
        blocks,
        actions: known.slice(0, MAX.actions),
      },
    }
  }

  /** A block ready to load, or why there is none. */
  function readBlock(input: Record<string, unknown> | null): UiBlock | string {
    const title = text(input?.title, MAX.title)
    const textKind = oneOf(input?.kind, TEXT_KINDS)
    if (textKind) {
      const lines = (text(input?.text, MAX.text) ?? '')
        .split('\n')
        .map((line) => line.split('|').map((part) => part.trim()))
        .filter((parts) => parts.some(Boolean))
        .slice(0, MAX.lines)
      if (!lines.length) return `a ${textKind} needs \`text\``
      if (textKind === 'table' && lines.length < 2)
        return 'the first line of a table is its headings: add rows'
      return {
        kind: textKind,
        title,
        lines,
        tone:
          textKind === 'note'
            ? (oneOf(input?.tone, TONES) ?? 'info')
            : undefined,
        status: 'ready',
      }
    }

    const kind = oneOf(input?.kind, DATA_KINDS)
    if (!kind) return `unknown kind. Kinds: ${kinds().join(', ')}`
    const fitting = Object.keys(sources).filter(
      (item) =>
        sources[item]!.type === SOURCE_TYPE[kind] &&
        (kind !== 'chart' || byOf(sources[item]!).length > 0),
    )
    const key = oneOf(input?.source, fitting)
    if (!key)
      return `no such source for a ${kind}. Sources: ${
        fitting.filter((item) => isAllowed(sources[item]!)).join(', ') || 'none'
      }`

    const source = sources[key]!
    const by = byOf(source)
    const id =
      source.type === 'card' && source.id ? text(input?.id, MAX.id) : undefined
    if (source.type === 'card' && source.id && !id)
      return `${key} needs \`id\`: ${source.id}. Ask the person for it`
    return {
      kind,
      title,
      source: key,
      by: kind === 'chart' ? (oneOf(input?.by, by) ?? by[0]) : undefined,
      compare: kind === 'stat' && input?.compare === true,
      id,
      status: isAllowed(source) ? 'loading' : 'denied',
    }
  }

  const byOf = (source: Source) =>
    source.type === 'metric' ? (source.by ?? []) : []

  /** The kinds this person has something for. */
  function kinds(): BlockKind[] {
    const allowed = Object.values(sources).filter(isAllowed)
    return [
      ...DATA_KINDS.filter((kind) =>
        allowed.some(
          (source) =>
            source.type === SOURCE_TYPE[kind] &&
            (kind !== 'chart' || byOf(source).length > 0),
        ),
      ),
      ...TEXT_KINDS,
    ]
  }

  async function load(
    block: UiBlock,
    range: Range,
    signal: AbortSignal,
  ): Promise<Pick<UiBlock, 'status' | 'data'>> {
    const source = sources[block.source!]!
    const context: LoadContext = {
      range,
      by: block.by,
      compare: block.compare ?? false,
      id: block.id,
      signal,
    }
    try {
      const data: unknown = await source.load(context)
      const empty =
        data == null ||
        (block.kind === 'list' && !(data as ListData).rows.length) ||
        (block.kind === 'chart' && !(data as MetricData).points?.length)
      return empty ? { status: 'empty' } : { status: 'ready', data }
    } catch (error) {
      if (!signal.aborted)
        console.error('[agent] %s did not load', block.source, error)
      return { status: 'error' }
    }
  }

  /** What the model may know of a block. */
  function tell(block: UiBlock): string {
    const source = block.source ? sources[block.source] : undefined
    const title = block.title ?? source?.title ?? block.kind
    if (block.status !== 'ready' || !source) {
      const status = {
        ready: 'shown',
        loading: 'still loading',
        empty: 'nothing found',
        error: 'did not load',
        denied: 'this person has no access',
      }[block.status]
      return `${title}: ${status}`
    }
    let told: string | undefined
    if (source.type === 'metric' && source.tell) {
      const { value, previous } = block.data as MetricData
      told = formatUnit(value, source.unit, format)
      if (previous !== undefined)
        told += ` (before: ${formatUnit(previous, source.unit, format)})`
    }
    if (source.type === 'list' && source.tell) {
      const { rows, total } = block.data as ListData
      told = format.formatNumber(total ?? rows.length)
    }
    if (source.type === 'card') told = source.tell?.(block.data)
    return `${title}: ${told ?? 'shown'}`
  }

  async function run(
    args: unknown,
    {
      signal = new AbortController().signal,
      onChange,
      timeoutMs,
    }: RunOptions = {},
  ): Promise<UiToolResult> {
    const { view: first, problems } = read(args)
    let view = first
    onChange?.(view)

    // The same question once, however many blocks ask it.
    const asked = new Map<string, ReturnType<typeof load>>()
    const loads = view.blocks.map(async (block, index) => {
      if (block.status !== 'loading' || !view.range) return
      const { source, by, compare, id } = block
      const key = JSON.stringify([source, by, compare, id])
      const loading = asked.get(key) ?? load(block, view.range, signal)
      asked.set(key, loading)
      const loaded = await loading
      if (signal.aborted) return
      view = {
        ...view,
        blocks: view.blocks.map((item, at) =>
          at === index ? { ...item, ...loaded } : item,
        ),
      }
      onChange?.(view)
    })

    let timer: ReturnType<typeof setTimeout> | undefined
    await Promise.race([
      Promise.all(loads),
      ...(timeoutMs === undefined
        ? []
        : [
            new Promise<void>((resolve) => {
              timer = setTimeout(resolve, Math.max(0, timeoutMs))
            }),
          ]),
    ])
    clearTimeout(timer)

    return {
      shown: view.blocks.filter(
        ({ status }) => status === 'ready' || status === 'loading',
      ).length,
      summary: view.blocks.map(tell).join('\n') || 'nothing was shown',
      ...(problems.length ? { problems } : {}),
    }
  }

  return {
    name,
    version,
    options,
    run,
    // Getters: who is signed in, and so what they may see, can change after this call.
    get description() {
      return describe(options)
    },
    get parameters() {
      return schema(options, kinds())
    },
  }
}

function describe({ sources, actions, guide }: UiTool['options']): string {
  const lines = [
    'Shows cards, figures, tables and steps to the person, in the chat. Use it when seeing is ' +
      'better than reading: figures, a comparison, a record, steps to follow. For a short answer ' +
      'just write. Call it once per answer, then add one or two sentences and do not repeat ' +
      'what is on the screen. Never write a figure that this tool did not give you.',
    ...(guide ? [guide] : []),
  ]
  const names = allowedNames(sources)
  if (names.length) {
    lines.push(
      'Sources:',
      ...names.map((name) => {
        const source = sources[name]!
        const kind = source.type === 'metric' ? 'stat' : source.type
        const by =
          source.type === 'metric' && source.by?.length
            ? `, or chart by ${source.by.join(' / ')}`
            : ''
        const id =
          source.type === 'card' && source.id ? `, id = ${source.id}` : ''
        const ofRange =
          source.type === 'list' && source.ofRange ? ' of the range' : ''
        return `- ${name} (${kind}${ofRange}${by}${id}): ${source.about}`
      }),
      'If no source has what was asked, say so.',
    )
  }
  const offered = allowedNames(actions)
  if (offered.length)
    lines.push(
      'Actions (buttons only the person presses):',
      ...offered.map((name) => `- ${name}: ${actions[name]!.about}`),
    )
  return lines.join('\n')
}

function schema(
  { sources, actions }: UiTool['options'],
  kinds: BlockKind[],
): ToolParameters {
  const choice = (values: readonly string[], description: string) => ({
    type: 'string',
    enum: [...values],
    maxLength: Math.max(...values.map((value) => value.length)),
    description,
  })
  const string = (maxLength: number, description: string) => ({
    type: 'string',
    maxLength,
    description,
  })
  const names = allowedNames(sources)
  const allowed = names.map((name) => sources[name]!)
  const by = [
    ...new Set(
      allowed.flatMap((source) =>
        source.type === 'metric' ? (source.by ?? []) : [],
      ),
    ),
  ]
  const offered = allowedNames(actions)

  return {
    type: 'object',
    properties: {
      title: string(MAX.title, "A short heading, in the person's language."),
      ...(names.length && {
        range: choice(
          RANGES,
          'The period of every figure and of the lists that say so. lastMonth is the calendar month before this one. Default: thisMonth.',
        ),
      }),
      blocks: {
        type: 'array',
        minItems: 1,
        maxItems: MAX.blocks,
        items: {
          type: 'object',
          properties: {
            kind: choice(
              kinds,
              'steps: what to do, in order. facts: labels with values. table: a comparison. ' +
                'note: one thing to be careful about.' +
                (names.length ? ' The others show a source.' : ''),
            ),
            ...(names.length && {
              source: choice(names, 'For stat, chart, list and card.'),
            }),
            ...(by.length && {
              by: choice(by, 'For chart: what to split by.'),
              compare: {
                type: 'boolean',
                description:
                  'For stat: also the change since the period before.',
              },
            }),
            ...(allowed.some(
              (source) => source.type === 'card' && source.id,
            ) && {
              id: string(MAX.id, 'For card: which record.'),
            }),
            title: string(
              MAX.title,
              "Only when the source's own title won't do.",
            ),
            text: string(
              MAX.text,
              'For steps, facts, table and note. One item per line, its parts split by " | ": ' +
                '"step | detail", "label | value", or cells with the headings in the first line.',
            ),
            tone: choice(TONES, 'For note.'),
          },
          required: ['kind'],
          additionalProperties: false,
        },
      },
      ...(offered.length && {
        actions: {
          type: 'array',
          maxItems: MAX.actions,
          items: choice(offered, 'A next step to offer.'),
        },
      }),
    },
    required: ['blocks'],
    additionalProperties: false,
  }
}
