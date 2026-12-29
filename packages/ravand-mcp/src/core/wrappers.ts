// Parts of a table or a form that crash the page: rendered outside `<table.AppTable>` or `<Form>`.
// Only what is sure: the table or form is made in the same component, and the part is in the JSX it
// returns. A part in a prop, a variable or a callback may be placed inside the wrapper by others;
// only Ravand's own layouts surely render a prop (`actions`) outside their children.

export interface OutsidePart {
  /** The tag as written: `table.DataTableToolbar`. */
  part: string
  /** The table's or form's name in the component. */
  owner: string
  kind: 'table' | 'form'
  index: number
  /** The layout whose prop holds the part: its children, and a wrapper there, are elsewhere. */
  layout?: string
}

const TABLE_PARTS =
  'DataTable|DataTableToolbar|DataTablePagination|DataTableViewOptions|DataTableSelectionBar'

const KINDS = [
  {
    kind: 'table',
    hook: 'useAppTable',
    parts: TABLE_PARTS,
    wrapper: /<((?:\w+\.)?AppTable)\b/g,
  },
  {
    kind: 'form',
    hook: 'useAppForm',
    parts: 'SubmitButton',
    wrapper: /<((?:\w+\.)?(?:AppForm|Form))\b/g,
  },
] as const

/** End of the opening tag at `start`: its `>` outside braces. */
function tagEnd(text: string, start: number): number {
  let depth = 0
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}') depth--
    else if (text[i] === '>' && depth === 0) return i
  }
  return text.length
}

/** Is `at` between the tag opened at `start` and the one that closes it? */
function isInside(text: string, name: string, start: number, at: number) {
  const end = tagEnd(text, start)
  if (end > at || text[end - 1] === '/') return false
  let depth = 1
  for (const m of text
    .slice(end, at)
    .matchAll(
      new RegExp(`<(/?)${name.replaceAll('.', '\\.')}(?=[\\s>/])`, 'g'),
    ))
    if (m[1]) {
      if (--depth === 0) return false
    } else if (text[tagEnd(text, end + m.index) - 1] !== '/') depth++
  return true
}

/** A DataTable already has a card in table mode and individual cards on phones. */
export function wrappedTables(text: string): number[] {
  if (!text.includes('DataTable')) return []
  const wrappers = [...text.matchAll(/<([A-Za-z][\w.]*)(?=[\s>])/g)].filter(
    (m) =>
      m[1] === 'Card' ||
      /\bclassName\s*=\s*(?:["'][^"']*|\{[^}]*)(?<=[\s"'\x60])bg-card(?=[\s"'\x60])/.test(
        text.slice(m.index, tagEnd(text, m.index)),
      ),
  )
  return [...text.matchAll(/<(?:\w+\.)?DataTable(?=[\s/>])/g)]
    .filter((table) =>
      wrappers.some(
        (m) =>
          m.index < table.index && isInside(text, m[1]!, m.index, table.index),
      ),
    )
    .map((table) => table.index)
}

/** Is the part inside a wrapper, or inside a component that gets the table or form and may be one? */
function isWrapped(text: string, wrapper: RegExp, owner: string, at: number) {
  const before = text.slice(0, at)
  for (const m of before.matchAll(wrapper))
    if (isInside(text, m[1]!, m.index, at)) return true
  const passed = new RegExp(`(?<![\\w.])${owner}\\b(?!\\s*[.=])`)
  for (const m of before.matchAll(/(?<!\w)<([A-Z][\w.]*|\w+\.\w+)(?=[\s>])/g)) {
    const attributes = text
      .slice(m.index, tagEnd(text, m.index))
      .replace(/'[^'\n]*'|"[^"\n]*"/g, '')
    if (passed.test(attributes) && isInside(text, m[1]!, m.index, at))
      return true
  }
  return false
}

const STATEMENT =
  /\b(return|const|let|var|function|if|else|switch|for|while|throw|class)\b/g

/** The Ravand layout one of whose props has its value's `{` at `open`. */
function layoutOfProp(text: string, open: number): string | undefined {
  const tag = [
    ...text.slice(0, open).matchAll(/(?<!\w)<([A-Za-z][\w.]*)(?=\s)/g),
  ]
    .filter(({ index }) => tagEnd(text, index) > open)
    .at(-1)?.[1]
  return tag &&
    /^(?:PageLayout|TabLayout)$/.test(tag) &&
    new RegExp(
      `\\bimport\\s*\\{[^}]*\\b${tag}\\b[^}]*\\}\\s*from\\s*['"]@bonyad/ravand/layouts['"]`,
    ).test(text)
    ? tag
    : undefined
}

/**
 * Is the tag at `at` in the JSX that the component which declares `owner` returns? With the layout
 * whose prop it is in, if any.
 */
function returnedIn(
  text: string,
  at: number,
  owner: string,
  hook: string,
): { layout?: string } | false {
  let layout: string | undefined
  const declared = new RegExp(`\\b(?:const|let)\\s+${owner}\\s*=\\s*${hook}\\b`)
  let depth = 0
  let returned = false
  // The code between the enclosing bracket and the part, without nested brackets.
  let level = ''
  for (let i = at - 1; i >= 0; i--) {
    const c = text[i]!
    if (c === ')' || c === ']' || c === '}') depth++
    else if (c === '(' || c === '[' || c === '{') {
      if (depth > 0) {
        depth--
        continue
      }
      const before = text.slice(Math.max(0, i - 60), i).trimEnd()
      if (c === '(') {
        // An argument: whatever takes it may put it anywhere.
        const called = /([\w$]+)$/.exec(before)?.[1]
        if (called && !/^(?:return|map|flatMap)$/.test(called)) return false
      } else if (c === '{') {
        // A prop's value.
        if (before.endsWith('=')) {
          layout = layoutOfProp(text, i)
          if (!layout) return false
          level = ''
          continue
        }
        const last = [...level.matchAll(STATEMENT)].at(-1)?.[1]
        if (declared.test(level))
          return last === 'return' ||
            (returned && (last === 'if' || last === 'else'))
            ? { layout }
            : false
        if (last) {
          if (last !== 'return' && !(returned && /^(?:if|else)$/.test(last)))
            return false
          returned = true
        }
      }
      level = ''
    } else if (depth === 0) level = c + level
  }
  return false
}

/** The parts in `text` (without comments) that surely crash the page. */
export function partsOutside(text: string): OutsidePart[] {
  return KINDS.flatMap(({ kind, hook, parts, wrapper }) => {
    if (!text.includes(hook)) return []
    const owners = new Set(
      [
        ...text.matchAll(
          new RegExp(`\\b(?:const|let)\\s+(\\w+)\\s*=\\s*${hook}\\b`, 'g'),
        ),
      ].map((m) => m[1]!),
    )
    return [...owners].flatMap((owner) =>
      [
        ...text.matchAll(
          new RegExp(`<((?:${owner}\\.)?(?:${parts}))(?=[\\s/>])`, 'g'),
        ),
      ].flatMap((m) => {
        const place = returnedIn(text, m.index, owner, hook)
        return place && !isWrapped(text, wrapper, owner, m.index)
          ? [{ part: m[1]!, owner, kind, index: m.index, ...place }]
          : []
      }),
    )
  })
}
