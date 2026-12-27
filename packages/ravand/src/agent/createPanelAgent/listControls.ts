import {
  type FilterDef,
  formatDateRange,
  parseDateRange,
} from '../../table/search/tableSearch/tableSearch'
import {
  getTableSearch,
  type TableSearchController,
} from '../../table/search/useTableSearch/useTableSearch'
import { type AgentTable, agentTableOf } from '../../table/agentTables'
import { columnLabel } from '../../table/columns/columnLabel'

/** Something `set_fields` can set, that isn't a component: a list's filter, its sort or its page. */
export interface ListControl {
  ref: string
  name: string
  kind: string
  value: unknown
  /** What it takes, when the choices don't say it. */
  takes?: string
  choices?: string[]
  /** Throws, saying what would have worked. */
  set: (text: string) => void
  get: () => unknown
  restore: (value: unknown) => void
}

export interface ListOnPage extends AgentTable {
  element: Element
  search: TableSearchController | undefined
  controls: ListControl[]
}

const same = (a: string, b: string) =>
  a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()

/** An option's value, by its label or its value. */
function optionOf(name: string, options: Record<string, string>, text: string) {
  const match = Object.entries(options).find(
    ([value, label]) => same(value, text) || same(label, text),
  )
  if (match) return match[0]
  const labels = Object.values(options)
  throw new Error(
    labels.length
      ? `No "${text}" in ${name}. Its choices: ${labels.slice(0, 50).join(', ')}.`
      : `The choices of ${name} are still loading. Try again.`,
  )
}

/** A filter's value for the URL, from what a model writes. */
function filterValue(filter: FilterDef, text: string): unknown {
  const { label, options = {} } = filter
  if (!text.trim()) return undefined
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  switch (filter.kind) {
    case 'text':
      return text.trim()
    case 'select':
      return optionOf(label, options, text)
    case 'multiSelect':
      return lines.map((line) => optionOf(label, options, line))
    case 'boolean':
      return optionOf(label, { true: 'true', false: 'false' }, text) === 'true'
    case 'number': {
      const number = Number(text)
      if (Number.isNaN(number))
        throw new Error(`${label} takes a number, like 1250000.`)
      return number
    }
    case 'dateRange': {
      const value = formatDateRange({ from: lines[0]!, to: lines[1] })
      const range = parseDateRange(value)
      if (!range || lines.length > 2 || (range.to && range.to < range.from))
        throw new Error(
          `${label} takes two Gregorian ISO dates, one per line: the first day, then the last.`,
        )
      const { maxDays } = filter
      const days = range.to
        ? (Date.parse(range.to) - Date.parse(range.from)) / 86_400_000 + 1
        : 1
      if (maxDays && days > maxDays)
        throw new Error(`${label} takes at most ${maxDays} days.`)
      return value
    }
  }
}

/** How a filter's value reads: options by their label. */
function shown(filter: FilterDef, value: unknown): unknown {
  if (value === undefined || value === null) return null
  const label = (one: unknown) => filter.options?.[String(one)] ?? one
  if (filter.kind === 'dateRange') {
    const range = parseDateRange(String(value))
    return range ? [range.from, range.to ?? null] : null
  }
  return Array.isArray(value) ? value.map(label) : label(value)
}

const TAKES: Partial<Record<FilterDef['kind'], string>> = {
  multiSelect: 'choices, one per line',
  dateRange: 'two ISO dates, one per line',
  number: 'a number',
  boolean: 'true or false',
}

/** The lists a person can reach now, each with what can be set on it. */
export function listsOnPage(document: Document): ListOnPage[] {
  return [...document.querySelectorAll('[data-slot="data-table"]')]
    .filter((element) => !element.closest('[inert], [data-agent-hidden]'))
    .flatMap((element, index) => {
      const found = agentTableOf(element)
      return found ? [listOf(element, found, `t${index + 1}`)] : []
    })
}

function listOf(element: Element, found: AgentTable, id: string): ListOnPage {
  const { table } = found
  const search = getTableSearch(table)
  const controls: ListControl[] = []
  /** The search as it is when it is asked for, not when the page was read. */
  const now = () => getTableSearch(agentTableOf(element)?.table ?? table)

  for (const filter of search?.filters ?? []) {
    if (filter.hidden) continue
    const get = () => now()?.search[filter.key]
    const restore = (value: unknown) => now()?.setFilter(filter.key, value)
    controls.push({
      ref: `${id}.${filter.key}`,
      name: filter.label,
      kind: 'filter',
      value: shown(filter, get()),
      takes: TAKES[filter.kind],
      choices: filter.options && Object.values(filter.options),
      set: (text) => restore(filterValue(filter, text)),
      get,
      restore,
    })
  }

  if (search?.sort.length) {
    const sorts = Object.fromEntries(
      search.sort.flatMap((key) => {
        const column = table.getAllLeafColumns().find((one) => one.id === key)
        const label = column ? columnLabel(column) : key
        return [
          [key, `${label} ascending`],
          [`-${key}`, `${label} descending`],
        ]
      }),
    )
    const get = () => now()?.search.sort
    const restore = (value: unknown) => {
      const sort = typeof value === 'string' ? value : ''
      const current = agentTableOf(element)?.table ?? table
      current.setSorting(
        sort
          ? [{ id: sort.replace(/^-/, ''), desc: sort.startsWith('-') }]
          : [],
      )
    }
    controls.push({
      ref: `${id}.sort`,
      name: 'sort',
      kind: 'sort',
      value: sorts[String(get())] ?? null,
      choices: Object.values(sorts),
      set: (text) => restore(text.trim() ? optionOf('sort', sorts, text) : ''),
      get,
      restore,
    })
  }

  const pages = search?.pagination === 'cursor' ? 0 : table.getPageCount()
  if (pages > 1) {
    const get = () =>
      (agentTableOf(element)?.table ?? table).state.pagination.pageIndex + 1
    const restore = (value: unknown) =>
      (agentTableOf(element)?.table ?? table).setPageIndex(Number(value) - 1)
    controls.push({
      ref: `${id}.page`,
      name: 'page',
      kind: 'page',
      value: get(),
      takes: `a number from 1 to ${pages}`,
      set: (text) => {
        const page = Number(text)
        if (!Number.isInteger(page) || page < 1 || page > pages)
          throw new Error(`page takes a number from 1 to ${pages}.`)
        restore(page)
      },
      get,
      restore,
    })
  }

  return { ...found, element, search, controls }
}
