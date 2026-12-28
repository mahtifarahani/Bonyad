// `tableSearch` filters that show their raw values (`in_visit`) in the filter bar: an enum without `options`.
import { posix } from 'node:path'

/** An app's source without comments, by path relative to `src/`. */
export type Sources = ReadonlyMap<string, string>

export interface RawFilter {
  key: string
  index: number
  /** The enum's values, when the source says them. */
  values: string[]
  /** The `.meta({ … })` to write. */
  meta: string
  /** The import the fix needs, when it isn't there. */
  import?: string
}

const CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' }

/** Index of the bracket that closes the one at `open`, past strings and nested ones. */
export function closing(text: string, open: number): number {
  const stack: string[] = []
  for (let i = open; i < text.length; i++) {
    const c = text[i]!
    if (c === "'" || c === '"' || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++
    } else if (CLOSE[c]) stack.push(CLOSE[c])
    else if (c === stack.at(-1)) {
      stack.pop()
      if (!stack.length) return i
    }
  }
  return text.length
}

/** The `key: value` pairs of the object literal at `open`, one level deep. */
function entries(text: string, open: number) {
  const end = closing(text, open)
  const out: { key: string; value: string; index: number }[] = []
  let start = open + 1
  for (let i = start; i <= end; i++) {
    const c = text[i]
    if (c === "'" || c === '"' || c === '`') {
      for (i++; i < end && text[i] !== c; i++) if (text[i] === '\\') i++
    } else if (i < end && CLOSE[c!]) i = closing(text, i)
    else if (c === ',' || i === end) {
      const part = text.slice(start, i)
      const pair = /^\s*(?:(\w+)|'([^']+)'|"([^"]+)")\s*:\s*/.exec(part)
      if (pair)
        out.push({
          key: (pair[1] ?? pair[2] ?? pair[3])!,
          value: part.slice(pair[0].length).trim(),
          index: start + /^\s*/.exec(part)![0].length,
        })
      start = i + 1
    }
  }
  return out
}

const strings = (text: string) =>
  [...text.matchAll(/'([^'\n]*)'|"([^"\n]*)"/g)].map((m) => (m[1] ?? m[2])!)

/** Where `const <name> = …` is in the app, near `file` first. */
function declaration(sources: Sources, file: string, name: string) {
  const pattern = new RegExp(`\\bconst\\s+${name}\\b[^=]*=\\s*`)
  const near = posix.dirname(file)
  const files = [...sources.keys()].sort(
    (a, b) => Number(b.startsWith(near)) - Number(a.startsWith(near)),
  )
  for (const path of [file, ...files]) {
    const text = sources.get(path)!
    const found = pattern.exec(text)
    if (found) return { file: path, text, at: found.index + found[0].length }
  }
  return undefined
}

/** The enum's values, and the label record they are the keys of when it is written that way. */
function enumValues(sources: Sources, file: string, argument: string) {
  if (argument.startsWith('['))
    return { values: strings(argument.slice(0, closing(argument, 0))) }
  const name = /^(\w+)/.exec(argument)?.[1]
  const found = name && declaration(sources, file, name)
  if (!found) return { values: [] }
  const rest = found.text.slice(found.at)
  if (rest.startsWith('['))
    return { values: strings(rest.slice(0, closing(rest, 0))) }
  const record = /^Object\s*\.\s*keys\(\s*(\w+)/.exec(rest)?.[1]
  const labels = record ? declaration(sources, found.file, record) : undefined
  return labels?.text[labels.at] === '{'
    ? {
        values: entries(labels.text, labels.at).map(({ key }) => key),
        labels: { name: record!, file: labels.file },
      }
    : { values: [] }
}

const LABELS =
  /\bexport\s+const\s+(\w*(?:label|option|title|name|text)\w*)\b[^={]*=\s*(?=\{)/gi

/** A value → label record of the app that has a text for each of `values`. */
function labelRecord(sources: Sources, values: string[]) {
  if (!values.length) return undefined
  for (const [file, text] of sources)
    for (const m of text.matchAll(LABELS)) {
      const labels = new Map(
        entries(text, m.index + m[0].length).map(({ key, value }) => [
          key,
          value,
        ]),
      )
      if (
        labels.size === values.length &&
        values.every((value) => /^['"`]/.test(labels.get(value) ?? ''))
      )
        return { name: m[1]!, file }
    }
  return undefined
}

/** `in_visit`, `inStock`, `low-stock`: a value for the code, not a word for the user (`Approved`). */
const isCode = (value: string) =>
  /^[a-z][A-Za-z0-9]*$|^[A-Za-z0-9]+(?:_[A-Za-z0-9]+)+$|^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(
    value,
  )

const TOOLBAR = /<(?:\w+\.)?DataTableToolbar\b/g
const moduleDir = (file: string) => /^modules\/[^/]+\//.exec(file)?.[0]

/** Does a page show this list's generated filters? Not with a bar of its own, or its own children. */
function showsFilters(sources: Sources, name: string | undefined) {
  const named = name && new RegExp(`\\b${name}\\b`)
  const users = named
    ? [...sources].filter(
        ([path, text]) => !path.startsWith('routes/') && named.test(text),
      )
    : []
  const modules = new Set(users.map(([path]) => moduleDir(path) ?? path))
  const toolbars = (files: Iterable<[string, string]>) =>
    [...files].flatMap(([, text]) =>
      [...text.matchAll(TOOLBAR)].map(({ index }) => {
        let depth = 0
        for (let i = index; i < text.length; i++) {
          if (text[i] === '{') depth++
          else if (text[i] === '}') depth--
          else if (text[i] === '>' && !depth)
            return (
              text[i - 1] === '/' && !/\schildren=/.test(text.slice(index, i))
            )
        }
        return false
      }),
    )
  const own = toolbars(users)
  const found = own.length
    ? own
    : toolbars(
        [...sources].filter(([path]) => modules.has(moduleDir(path) ?? path)),
      )
  return found.length > 0 && found.every(Boolean)
}

/** The filters of `file` whose raw values the user sees, with the line that fixes each. */
export function rawFilters(sources: Sources, file: string): RawFilter[] {
  const text = sources.get(file) ?? ''
  return [...text.matchAll(/(?<![\w.])tableSearch\s*\(\s*(?=\{)/g)].flatMap(
    ({ index, 0: call }) => {
      const open = index + call.length
      const filters = entries(text, open).find(({ key }) => key === 'filters')
      if (!filters?.value.startsWith('{')) return []
      const name = [
        ...text.slice(0, index).matchAll(/\b(?:const|function)\s+(\w+)/g),
      ].at(-1)?.[1]
      const at = text.indexOf('{', filters.index)
      const found = entries(text, at).flatMap(
        ({ key, value, index: start }) => {
          const head = /^z\s*\.\s*(?:array\(\s*z\s*\.\s*)?enum\(\s*/.exec(value)
          if (!head) return []
          const metas = [...value.matchAll(/\.\s*meta\(\s*/g)].map((m) => {
            const from = m.index + m[0].length
            return value.slice(
              from,
              closing(value, m.index + m[0].indexOf('(')),
            )
          })
          // A shared constant or a spread may say it.
          if (
            metas.some((meta) => !meta.startsWith('{') || meta.includes('...'))
          )
            return []
          if (metas.some((meta) => /\b(?:options|hidden)\b\s*[:,}]/.test(meta)))
            return []
          const { values, labels: record } = enumValues(
            sources,
            file,
            value.slice(head[0].length),
          )
          if (values.length && !values.some(isCode)) return []

          const labels = record ?? labelRecord(sources, values)
          const own = metas
            .at(-1)
            ?.trim()
            .slice(1, -1)
            .trim()
            .replace(/,$/, '')
            .replace(/\s*\n\s*/g, ' ')
          const options =
            labels?.name ??
            `{ ${(values.length ? values : ['value']).map((v) => `${/^\w+$/.test(v) ? v : `'${v}'`}: '…'`).join(', ')} }`
          const same = labels && moduleDir(labels.file) === moduleDir(file)
          const target = labels?.file.replace(/\.tsx?$/, '') ?? ''
          const path = posix.relative(posix.dirname(file), target)
          return [
            {
              key,
              index: start,
              values,
              meta: `.meta({ ${own || "label: '…'"}, options: ${options} })`,
              ...(labels &&
                labels.file !== file &&
                !new RegExp(`\\b${labels.name}\\b`).test(text) && {
                  import: `import { ${labels.name} } from '${same ? (path.startsWith('.') ? path : `./${path}`) : `@/${target}`}'`,
                }),
            },
          ]
        },
      )
      return found.length && showsFilters(sources, name) ? found : []
    },
  )
}
