// Picks the DOM node a PM means (the visual node) and the ladder of bigger nodes above it.
interface Kind {
  kind: string // word kept in ref.label (reaches the model)
  display: string // word shown in the hover ladder
}
export interface Rung extends Kind {
  node: Element
  menu?: boolean
  title?: string // visible title of a container (card, section, form)
}

const BUTTON =
  'button, [role="button"], a[href], [role="menuitem"], [role="switch"], [role="checkbox"]'
const SECTION = '[data-slot="card"], section'
const CHART = '.ts-chart-host, [data-slot="chart"], canvas, [class*="Chart"]'
const HEADING = 'h1, h2, h3, h4, h5, h6, [data-slot="card-title"]'
const clean = (text: string | null | undefined) =>
  (text ?? '').replace(/\s+/g, ' ').trim()

const hasOwnText = (node: Element) =>
  Array.from(node.childNodes).some(
    (child) => child.nodeType === Node.TEXT_NODE && clean(child.textContent),
  )

// The visible title of a container: its aria-label or the first heading that belongs to it.
function titleOf(el: Element) {
  const label = clean(el.getAttribute('aria-label'))
  if (label) return label.slice(0, 60)
  const heading = Array.from(el.querySelectorAll(HEADING)).find(
    (item) => item.closest(SECTION) === el && clean(item.textContent),
  )
  return heading ? clean(heading.textContent).slice(0, 60) : undefined
}

function classify(el: Element, text: boolean): Rung | undefined {
  const rung = (
    kind: string,
    display = kind,
    node: Element = el,
    menu?: boolean,
  ): Rung => ({
    node,
    kind,
    display,
    menu,
  })
  if (el.matches('input, textarea, select')) {
    const node = el.closest('[data-slot="field"], label') ?? el
    return rung('فیلد', 'فیلد', node)
  }
  if (el.matches('[data-slot="field"]')) return rung('فیلد')
  if (el.matches('[role="tab"]')) return rung('زبانه')
  if (el.matches('[data-slot="badge"]')) return rung('برچسب')
  if (el.matches('th, [role="columnheader"]')) return rung('ستون')
  if (el.matches('td, [role="cell"]')) return rung('ستون', 'سلول')
  if (el.matches(BUTTON)) {
    // A sortable header's label is the column, not a button; its icon-only buttons are.
    if (el.closest('th') && clean(el.textContent)) return undefined
    const menu = !!el.closest(
      '[data-mini-panel] :is(nav, [role="navigation"], [data-slot="sidebar"])',
    )
    const kind = menu ? 'منو' : clean(el.textContent) ? 'دکمه' : 'آیکن'
    return rung(kind, kind, el, menu)
  }
  if (el.matches(CHART)) return rung('نمودار')
  if (el.matches('img, [role="img"]')) return rung('تصویر')
  if (el.matches('tr, [role="row"]')) return rung('ردیف')
  if (el.matches('table, [role="table"]')) return rung('جدول')
  if (!text) return undefined
  // Layout wrappers with no title of their own are skipped, in the label and in the ladder.
  if (el.matches('form, [role="form"]'))
    return { ...rung('بخش', 'فرم'), title: titleOf(el) }
  if (el.matches('[role="tablist"]')) return rung('بخش', 'زبانه‌ها')
  if (el.matches(SECTION)) {
    const title = titleOf(el)
    if (!title && !el.matches('[data-slot="card"]')) return undefined
    return {
      ...rung('بخش', el.matches('[data-slot="card"]') ? 'کارت' : 'بخش'),
      title,
    }
  }
  return undefined
}

// The node under the cursor, as the smallest meaningful thing a PM can name.
export function pickVisual(target: Element): Rung | null {
  let textual: Element | undefined
  let section: Rung | undefined
  for (
    let el: Element | null = target;
    el && el !== document.body;
    el = el.parentElement
  ) {
    if (el.matches('[data-sketch-overlay]')) return null
    const found = classify(el, false)
    // rows and tables are ladder rungs, not first picks
    if (found && found.kind !== 'ردیف' && found.kind !== 'جدول') return found
    if (!textual && (/^H[1-6]$/.test(el.tagName) || hasOwnText(el)))
      textual = el
    section ??= classify(el, true)
  }
  if (textual) return { node: textual, kind: 'متن', display: 'متن' }
  // The empty part of a card header's row still means its heading.
  const row = target.closest('[class*="CardHeader-root"]')
  const heading =
    row &&
    Array.from(row.querySelectorAll(HEADING)).find((item) =>
      clean(item.textContent),
    )
  if (heading) return { node: heading, kind: 'متن', display: 'متن' }
  return section ?? null
}

const same = (a: DOMRect, b: DOMRect) =>
  Math.abs(a.left - b.left) < 1 &&
  Math.abs(a.top - b.top) < 1 &&
  Math.abs(a.right - b.right) < 1 &&
  Math.abs(a.bottom - b.bottom) < 1

// The visual node plus every meaningful ancestor, at most 6, ending below the page's main.
export function ladder(first: Rung): Rung[] {
  const rungs = [first]
  let last = first.node.getBoundingClientRect()
  for (
    let el = first.node.parentElement;
    el &&
    el !== document.body &&
    !el.matches('main, [data-mini-panel]') &&
    rungs.length < 6;
    el = el.parentElement
  ) {
    const found = classify(el, true)
    // A header's row says nothing a PM can use.
    if (
      !found ||
      (found.kind === 'ردیف' && first.node.matches('th, [role="columnheader"]'))
    )
      continue
    const box = found.node.getBoundingClientRect()
    if (same(box, last)) continue
    rungs.push(found)
    last = box
  }
  return rungs
}

export function pathTo(hosts: Element[], node: Element): number[] | undefined {
  const index = hosts.findIndex((host) => host.contains(node))
  if (index < 0) return undefined
  const steps: number[] = []
  for (let el = node; el !== hosts[index]; el = el.parentElement!)
    steps.unshift(Array.prototype.indexOf.call(el.parentElement!.children, el))
  const path = [index, ...steps]
  return path.length <= 32 && path.every((step) => step <= 500)
    ? path
    : undefined
}

// Deepest element reached; `complete` is false when the page changed since the path was taken.
export function followPath(
  hosts: Element[],
  path: number[] | undefined,
): { el: Element; complete: boolean } | null {
  let el: Element | undefined = path?.length ? hosts[path[0]] : undefined
  if (!el || !path) return null
  for (const step of path.slice(1)) {
    const next: Element | undefined = el.children[step]
    if (!next) return { el, complete: false }
    el = next
  }
  return { el, complete: true }
}
