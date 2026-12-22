// Derived and modified from dyad's selector client (Apache-2.0): client structure and overlay.
// Parent/child arrow behaviour adapted from react-grab (MIT). See NOTICE and licenses/.
import type {
  AnchorRect,
  FromPreview,
  PickedRef,
  ToPreview,
} from '../../shared/selector-protocol.ts'
import type { Resolved } from './resolve.ts'
import type { Rung } from './visual.ts'

import {
  findBySource,
  findMoved,
  resolveNode,
  sourceOccurrence,
} from './resolve.ts'
import { followPath, ladder, pathTo, pickVisual } from './visual.ts'

const post = (message: FromPreview) => window.parent.postMessage(message, '*')
const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()
const clean = (text: string) => normalize(text).slice(0, 200)
const fa = (n: number) =>
  String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const uid = () =>
  typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
const ownText = (node: Element) =>
  clean(
    Array.from(node.childNodes)
      .filter((child) => child.nodeType === Node.TEXT_NODE)
      .map((child) => child.textContent)
      .join(' '),
  )
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const BLUE = '#2563eb'
const LIBRARY = 'بخش ثابت پنل؛ قابل انتخاب نیست'

interface Target {
  gen: number
  rungs: Rung[]
  library: boolean
  fallback?: Resolved // no visual node matched: the source fiber's own boxes
  node: Element
}
interface Built {
  ref: PickedRef
  owner: HTMLElement | null
}
interface Pick {
  id: string
  rungs: Rung[]
  level: number
  fallback?: Resolved
}

let active = false
let overlay: HTMLDivElement | null = null
let outline: HTMLDivElement | null = null
let label: HTMLDivElement | null = null
let blockStyle: HTMLStyleElement | null = null
let markers: Extract<ToPreview, { type: 'sketch:markers' }>['markers'] = []
let scale = 1
let pinsVisible = true
let gen = 0
let structGen = 0
let frame = 0
let pointer: Element | null = null
interface Crumb {
  name: string
  text?: string
}
let hover: {
  el: Element
  target: Target
  level: number
  labels: { message: string; crumbs: Crumb[]; more: boolean }[]
} | null = null
let hoverPosted: string | null = null
let labelKey = ''
let mx = 0
let my = 0
let gapSince = 0
let labelW = 0
let labelH = 0
let styledFor: Element | null = null
let last: Pick | null = null
let picked: Element[] = []
let lastAnchors = ''
const described = new WeakMap<Element, Target>()
const selectedBoxes = new Map<Element, HTMLDivElement>()
const pins = new Map<number, HTMLDivElement>()
let markerEls: { gen: number; map: Map<number, Element[]> } = {
  gen: -1,
  map: new Map(),
}
let editing: {
  node: HTMLElement
  children: ChildNode[]
  editable: string | null
  ref: PickedRef
  oldText: string
} | null = null

const SHEET = `
[data-sketch-outline],[data-sketch-label]{transition:opacity 80ms linear}
[data-sketch-label]{background:#2563eb;color:#fff;font:500 11px/16px Vazirmatn,system-ui,sans-serif;padding:2px 6px;border-radius:6px;max-width:360px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl;transform-origin:0 0}
[data-sketch-selected]{animation:sketch-in 120ms linear}
@keyframes sketch-in{from{opacity:0}}
[data-sketch-marker]{transition:transform 260ms cubic-bezier(.34,1.36,.64,1),opacity 120ms linear}
@starting-style{[data-sketch-marker]{transform:scale(.6);opacity:0}}
[data-sketch-pins-hidden] [data-sketch-marker]{display:none}
@media (prefers-reduced-motion:reduce){
[data-sketch-selected]{animation:none}
[data-sketch-marker]{transition:opacity 120ms linear}
@starting-style{[data-sketch-marker]{transform:none;opacity:0}}}`

function root() {
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.dataset.sketchOverlay = ''
    overlay.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:2147483647;--ease:cubic-bezier(.23,1,.32,1);'
    overlay.style.setProperty('--k', String(1 / scale))
    overlay.toggleAttribute('data-sketch-pins-hidden', !pinsVisible)
    const sheet = document.createElement('style')
    sheet.textContent = SHEET
    overlay.append(sheet)
    document.body.append(overlay)
  }
  return overlay
}

function layer(attribute: string) {
  const node = document.createElement('div')
  node.setAttribute(attribute, '')
  node.style.cssText =
    'position:fixed;left:0;top:0;pointer-events:none;z-index:2147483647;box-sizing:border-box;'
  root().append(node)
  return node
}

function textOwner(node: Element): HTMLElement | null {
  const ownsText = (element: Element): element is HTMLElement =>
    element instanceof HTMLElement &&
    element.getClientRects().length > 0 &&
    !element.closest('[aria-hidden="true"], [data-sketch-overlay]') &&
    Array.from(element.childNodes).some(
      (child) =>
        child.nodeType === Node.TEXT_NODE && clean(child.textContent ?? ''),
    )
  if (ownsText(node)) return node
  for (const child of node.querySelectorAll('*'))
    if (ownsText(child)) return child
  return null
}

function headerText(header: Element) {
  const title = header
  return clean(textOwner(title)?.textContent ?? '')
}

function columnHint(cell: Element) {
  const row = cell.parentElement
  const index = row ? Array.from(row.children).indexOf(cell) : -1
  const headers = cell
    .closest('table')
    ?.querySelectorAll(
      'thead tr:last-child th, thead tr:last-child [role="columnheader"]',
    )
  return headers?.[index] ? headerText(headers[index]) : undefined
}

function fieldLabel(node: Element) {
  const field = node.matches('input, textarea, select')
    ? node
    : node.querySelector('input, textarea, select')
  if (!field) return ''
  const labels =
    'labels' in field
      ? (field.labels as NodeListOf<HTMLLabelElement> | null)
      : null
  const labelledBy = field
    .getAttribute('aria-labelledby')
    ?.split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')
  return clean(
    Array.from(labels ?? [])
      .map((item) => ownText(textOwner(item) ?? item))
      .join(' ') ||
      labelledBy ||
      field.getAttribute('aria-label') ||
      field.closest('[data-slot="field"]')?.querySelector('label')
        ?.textContent ||
      '',
  )
}

// MUI icon names a PM would call by their action.
const ICONS: Record<string, string> = {
  ContentCopy: 'کپی',
  Edit: 'ویرایش',
  Delete: 'حذف',
  FilterList: 'فیلتر',
}

// Builds the model-facing ref for one rung. null: an entry that cannot be named is not selectable.
function build(
  rung: Rung,
  fallback: Resolved | undefined,
  withPath: boolean,
): Built | null {
  const node = rung.node
  const resolved = fallback ?? resolveNode(node)
  let owner: HTMLElement | null = null
  let text = ''
  let hint: string | undefined
  let display = rung.display
  switch (rung.kind) {
    case 'فیلد':
      hint = text = fieldLabel(node)
      break
    case 'ستون':
      if (rung.display === 'سلول') {
        owner = textOwner(node)
        text = clean(owner?.textContent ?? node.textContent ?? '')
      } else {
        owner = textOwner(node)
        text = headerText(node)
      }
      break
    case 'ردیف':
      text = clean(
        Array.from(node.querySelectorAll('td, [role="cell"]'))
          .map((cell) => clean(cell.textContent ?? ''))
          .find(Boolean) ?? '',
      )
      hint = 'ردیف'
      break
    case 'تصویر':
      text = clean(
        node.getAttribute('alt') ?? node.getAttribute('aria-label') ?? '',
      )
      break
    case 'بخش':
      if (resolved?.loc.component === 'SectionBox') {
        if (display === 'کارت') display = 'بخش'
        const title = resolved.fiber.memoizedProps?.title
        text = typeof title === 'string' ? clean(title) : ''
      }
      break
    case 'نمودار':
    case 'جدول':
      break
    default:
      owner = textOwner(node)
      text = clean(owner?.textContent ?? '')
      if ((rung.menu || rung.kind === 'آیکن') && !text)
        text = clean(
          node.getAttribute('aria-label') ??
            node.getAttribute('title') ??
            ICONS[
              node
                .querySelector('svg[data-testid]')
                ?.getAttribute('data-testid')
                ?.replace(/Icon$/, '') ?? ''
            ] ??
            '',
        )
      if (rung.menu && !text) return null
  }
  const cell = node.closest('td, [role="cell"]')
  if (cell && hint === undefined) hint = columnHint(cell)
  const ref: PickedRef = {
    ...(resolved?.loc ?? { file: '', line: 0, col: 0, component: 'menu' }),
    tag: node.tagName.toLowerCase(),
    label: text ? `${rung.kind} "${text}"` : rung.kind,
    ...(display !== rung.kind ? { display } : {}),
    ...(text ? { text } : {}),
    ...(hint ? { hint } : {}),
    ...(resolved?.key !== undefined ? { key: resolved.key } : {}),
  }
  const path = withPath && resolved ? pathTo(resolved.hosts, node) : undefined
  if (path) ref.path = path
  if (withPath && resolved) {
    const occurrence = sourceOccurrence(resolved)
    if (occurrence !== undefined) ref.occurrence = occurrence
  }
  return { ref, owner }
}

function targetFor(el: Element): Target {
  const cached = described.get(el)
  if (cached?.gen === gen) return cached
  const first = pickVisual(el)
  const resolved = resolveNode(first?.node ?? el)
  let target: Target
  if (!first) {
    const host = resolved?.hosts[0]
    target = resolved
      ? {
          gen,
          library: false,
          node: host ?? el,
          fallback: resolved,
          rungs: [{ node: host ?? el, kind: 'بخش', display: 'بخش' }],
        }
      : { gen, library: true, rungs: [], node: el }
  } else if (!resolved && !first.menu)
    target = { gen, library: true, rungs: [], node: first.node }
  else if (first.menu && !build(first, undefined, false))
    target = { gen, library: true, rungs: [], node: first.node }
  else target = { gen, library: false, rungs: ladder(first), node: first.node }
  described.set(el, target)
  return target
}

function rectOf(rung: Rung | undefined, fallback?: Resolved): DOMRect | null {
  if (!rung) return null
  return fallback && rung.node === fallback.hosts[0]
    ? fallback.rect
    : rung.node.getBoundingClientRect()
}

function radius(node: Element) {
  const value = getComputedStyle(node).borderRadius
  return parseFloat(value) >= 4 || value.includes('%') ? value : '4px'
}

// Hovering a selected element's outline peeks at its note like hovering its pin.
let outlinePeek: number | undefined
function peekOutline(n: number | undefined) {
  if (n === outlinePeek) return
  const pin = outlinePeek === undefined ? undefined : pins.get(outlinePeek)
  if (outlinePeek !== undefined)
    post({
      type: 'sketch:pin',
      n: outlinePeek,
      phase: 'leave',
      rect: pin && pinRect(pin),
    })
  outlinePeek = n
  const next = n === undefined ? undefined : pins.get(n)
  if (n !== undefined)
    post({ type: 'sketch:pin', n, phase: 'hover', rect: next && pinRect(next) })
}

function hideHover(remove = false) {
  if (remove) {
    outline?.remove()
    label?.remove()
    outline = label = null
  } else {
    if (outline) outline.style.opacity = '0'
    if (label) label.style.opacity = '0'
  }
  peekOutline(undefined)
  hover = null
  labelKey = ''
  if (hoverPosted !== null) post({ type: 'sketch:hover', label: null })
  hoverPosted = null
}

function crumbOf(rung: Rung, built: Built | null): Crumb {
  let name = rung.display
  let text = built?.ref.text || undefined
  if (rung.kind === 'بخش') {
    if (
      name === 'کارت' &&
      resolveNode(rung.node)?.loc.component === 'SectionBox'
    )
      name = 'بخش'
    text ||= rung.title
  }
  return { name, text }
}

// The current rung, then the ones above it: no consecutive repeats, at most three.
function crumbsFor(target: Target, level: number) {
  const rung = target.rungs[level]
  const list: Crumb[] = []
  target.rungs.slice(level).forEach((item, index) => {
    const built = index === 0 ? build(item, target.fallback, false) : null
    const crumb = crumbOf(item, built)
    const prev = list.at(-1)
    if (!prev || prev.name !== crumb.name || prev.text !== crumb.text)
      list.push(crumb)
  })
  const built = build(rung, target.fallback, false)
  return {
    message: built?.ref.label ?? rung.kind,
    crumbs: list.slice(0, 3),
    more: list.length > 3,
  }
}

function chevron() {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', '9')
  svg.setAttribute('height', '9')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '3')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.style.cssText = 'margin:0 5px;vertical-align:-1px;opacity:.7;'
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute('d', 'm15 18-6-6 6-6') // points left: toward the bigger parent in RTL
  svg.append(path)
  return svg
}

// Every crumb and every quoted name is its own bidi isolate, so Latin names cannot reorder the label.
function labelNodes(crumbs: Crumb[], more: boolean, ladder: boolean) {
  const nodes: (Node | string)[] = []
  crumbs.forEach((crumb, index) => {
    if (index) nodes.push(chevron())
    const item = document.createElement('bdi')
    item.append(crumb.name)
    if (crumb.text) {
      const quoted = document.createElement('bdi')
      quoted.textContent = crumb.text
      item.append(' «', quoted, '»')
    }
    if (ladder) item.style.cssText = index ? 'opacity:.7' : 'font-weight:600'
    nodes.push(item)
  })
  if (more) nodes.push(chevron(), '…')
  return nodes
}

// A wrapper the pointer lands on in a gap: library, fiber fallback, or a section rung.
function holds(next: Target): boolean {
  if (!hover) return false
  const cur = hover.target.rungs[hover.level]?.node ?? hover.target.node
  const nextNode = next.rungs[0]?.node ?? next.node
  if (!cur.isConnected || nextNode === cur) return false
  const r = cur.getBoundingClientRect()
  const within = (d: number) =>
    mx >= r.left + d &&
    mx <= r.right - d &&
    my >= r.top + d &&
    my <= r.bottom - d
  // The 2px band along the edge of the current target; the interior belongs to whatever is under it.
  if (within(-2) && !within(2)) return true
  if (!isWeak(next) || !nextNode.contains(cur)) return false
  return dwelling()
}

const isWeak = (next: Target) =>
  next.library ||
  !!next.fallback ||
  next.rungs[0]?.display === 'بخش' ||
  next.rungs[0]?.display === 'کارت'

function dwelling() {
  if (!gapSince) {
    gapSince = performance.now()
    setTimeout(schedule, 160)
  }
  return performance.now() - gapSince < 150
}

function drawHover() {
  if (!pointer || !pointer.isConnected) {
    if (outline) hideHover()
    return
  }
  if (!hover || hover.el !== pointer || hover.target.gen !== gen) {
    const target = targetFor(pointer)
    // A container shows only after the pointer rests on it, so a fast sweep never flashes a card.
    if (
      (!outline || outline.style.opacity === '0') &&
      isWeak(target) &&
      dwelling()
    )
      return
    // Stay on the current target across a gap or an edge instead of jumping to its container.
    if (!(hover && hover.target.gen === gen && holds(target))) {
      gapSince = 0
      const keepLevel = hover?.el === pointer ? hover.level : 0
      hover = {
        el: pointer,
        target,
        level: Math.min(keepLevel, Math.max(target.rungs.length - 1, 0)),
        labels: [],
      }
      styledFor = null
    }
  }
  if (!hover) return
  const { target, level } = hover
  const rung = target.rungs[level]
  // The picked element already wears its selection outline; hover would double it.
  if (rung && !target.library && picked.includes(rung.node)) {
    if (outline) outline.style.opacity = '0'
    if (label) label.style.opacity = '0'
    if (hoverPosted !== null) post({ type: 'sketch:hover', label: null })
    hoverPosted = null
    labelKey = ''
    const n = markers.find((marker) =>
      elementsOf(marker.n).includes(rung.node),
    )?.n
    peekOutline(n)
    return
  }
  peekOutline(undefined)
  const rect = target.library
    ? target.node.getBoundingClientRect()
    : rectOf(rung, target.fallback)
  if (!rect || (!rect.width && !rect.height)) {
    hideHover()
    return
  }
  // A page-sized wrapper (main, the page section) is a gap, not a target: show nothing.
  if (
    (target.library || target.fallback) &&
    rect.width * rect.height > 0.45 * innerWidth * innerHeight
  ) {
    if (outline) outline.style.opacity = '0'
    if (label) label.style.opacity = '0'
    if (hoverPosted !== null) post({ type: 'sketch:hover', label: null })
    hoverPosted = null
    return
  }
  let crumbs: Crumb[] = [{ name: LIBRARY }]
  let more = false
  let message: string | null = null
  if (!target.library && rung) {
    const cached = (hover.labels[level] ??= crumbsFor(target, level))
    ;({ crumbs, more } = cached)
    message = cached.message
  }
  const text =
    crumbs.map((c) => `${c.name}|${c.text ?? ''}`).join('›') + (more ? '…' : '')
  outline ??= layer('data-sketch-outline')
  label ??= layer('data-sketch-label')
  const dashed = target.library
  const styleNode = target.library ? target.node : (rung?.node ?? target.node)
  // Colours and radius change only with the target; every frame writes just the box and the label spot.
  if (styledFor !== styleNode) {
    styledFor = styleNode
    Object.assign(outline.style, {
      border: `calc(${dashed ? 1 : 1.5}px * var(--k)) ${dashed ? 'dashed' : 'solid'} ${dashed ? '#94a3b8' : BLUE}`,
      background: dashed ? 'transparent' : 'rgb(37 99 235 / .06)',
      borderRadius: radius(styleNode),
    })
    label.style.background = dashed ? '#64748b' : BLUE
  }
  Object.assign(outline.style, {
    transform: `translate(${rect.left}px,${rect.top}px)`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  })
  const key = `${text}|${dashed}`
  if (key !== labelKey) {
    labelKey = key
    label.replaceChildren(...labelNodes(crumbs, more, !target.library))
    labelW = label.offsetWidth
    labelH = label.offsetHeight
  }
  // Clamp inside the viewport with plain pixels; the label is measured only when its text changes.
  const k = 1 / scale
  const w = labelW * k
  const h = labelH * k
  const inside = rect.top < h + 8 * k
  const x = Math.min(
    Math.max(rect.right - w, 4),
    Math.max(innerWidth - 4 - w, 4),
  )
  const y = Math.max(inside ? rect.top + 4 * k : rect.top - h - 4 * k, 4)
  label.style.transform = `translate(${x}px,${y}px) scale(${k})`
  outline.style.opacity = '1'
  label.style.opacity = '1'
  if (message !== hoverPosted) {
    hoverPosted = message
    post({ type: 'sketch:hover', label: message })
  }
}

function markerElements(ref: PickedRef): Element[] {
  const found =
    findBySource(ref.file, ref.line, ref.col, ref.key, ref.occurrence) ??
    findMoved(ref.file, ref.line, ref.component, ref.key, ref.occurrence)
  if (!found) return []
  const hosts = found.hosts
  const followed = followPath(hosts, ref.path)
  if (followed?.complete) return [followed.el]
  if (ref.text) {
    for (const host of hosts) {
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement
        if (
          parent &&
          normalize(node.textContent ?? '') === ref.text &&
          parent.getClientRects().length
        )
          return [parent]
      }
    }
  }
  return followed ? [followed.el] : hosts
}

function elementsOf(n: number) {
  if (markerEls.gen !== structGen)
    markerEls = { gen: structGen, map: new Map() }
  let list = markerEls.map.get(n)
  if (!list || list.some((el) => !el.isConnected)) {
    const marker = markers.find((item) => item.n === n)
    list = marker ? marker.refs.flatMap(markerElements) : []
    markerEls.map.set(n, list)
  }
  return list
}

function union(els: Element[]): AnchorRect | null {
  const boxes = els
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.width || box.height)
  if (!boxes.length) return null
  const left = Math.min(...boxes.map((box) => box.left))
  const top = Math.min(...boxes.map((box) => box.top))
  return {
    x: left,
    y: top,
    w: Math.max(...boxes.map((box) => box.right)) - left,
    h: Math.max(...boxes.map((box) => box.bottom)) - top,
  }
}

function drawSelected() {
  for (const [el, box] of selectedBoxes)
    if (!picked.includes(el)) {
      box.remove()
      selectedBoxes.delete(el)
    }
  for (const el of picked) {
    const rect = el.isConnected ? el.getBoundingClientRect() : null
    let box = selectedBoxes.get(el)
    if (!rect || (!rect.width && !rect.height)) {
      if (box) box.style.opacity = '0'
      continue
    }
    if (!box) {
      box = layer('data-sketch-selected')
      selectedBoxes.set(el, box)
    }
    Object.assign(box.style, {
      transform: `translate(${rect.left}px,${rect.top}px)`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      border: `calc(2px * var(--k)) solid ${BLUE}`,
      borderRadius: radius(el),
      opacity: '1',
    })
  }
}

const SVG = 'http://www.w3.org/2000/svg'
// lucide message-square, as in src/ui/icons.tsx
function noteGlyph() {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', '10')
  svg.setAttribute('height', '10')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2.5')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute(
    'd',
    'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z',
  )
  svg.append(path)
  return svg
}

function pinRect(pin: HTMLElement): AnchorRect {
  const r = pin.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}

function makePin(n: number) {
  const pin = layer('data-sketch-marker')
  pin.dataset.sketchMarker = String(n)
  pin.setAttribute('role', 'button')
  pin.setAttribute('tabindex', '0')
  pin.setAttribute('aria-label', `یادداشت ${fa(n)}`)
  pin.style.cssText +=
    'min-width:22px;height:22px;border-radius:11px;background:#2563eb;color:#fff;font:600 11px/22px Vazirmatn,system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;transform-origin:0 100%;scale:var(--k);direction:rtl;pointer-events:auto;cursor:pointer;outline-offset:2px;'
  const send = (phase: 'hover' | 'leave' | 'open') =>
    post({ type: 'sketch:pin', n, phase, rect: pinRect(pin) })
  pin.addEventListener('pointerenter', () => send('hover'))
  pin.addEventListener('pointerleave', () => send('leave'))
  pin.addEventListener('focus', () => send('hover'))
  pin.addEventListener('blur', () => send('leave'))
  pin.addEventListener('click', (event) => {
    event.stopPropagation()
    send('open')
  })
  pin.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      send('open')
    }
  })
  return pin
}

function drawPins() {
  const live = new Set<number>()
  const taken = new Map<string, number>()
  const k = 1 / scale
  for (const marker of markers) {
    const els = elementsOf(marker.n)
    const rect = els[0]?.getBoundingClientRect()
    let pin = pins.get(marker.n)
    if (!rect || (!rect.width && !rect.height)) {
      pin?.remove()
      pins.delete(marker.n)
      continue
    }
    live.add(marker.n)
    if (!pin) {
      pin = makePin(marker.n)
      pins.set(marker.n, pin)
    }
    const key = `${marker.n}|${marker.note ? 1 : 0}`
    if (pin.dataset.key !== key) {
      pin.dataset.key = key
      pin.replaceChildren(document.createTextNode(fa(marker.n)))
      if (marker.note) pin.append(noteGlyph())
      pin.style.padding = marker.note ? '0 6px' : '0'
    }
    // A failed item gets a red ring instead of a glyph.
    pin.style.boxShadow =
      marker.status === 'not_done'
        ? '0 0 0 calc(2px * var(--k)) #dc2626'
        : '0 1px 2px rgb(0 0 0 / .25)'
    const spot = `${Math.round(rect.right)}:${Math.round(rect.top)}`
    const shift = taken.get(spot) ?? 0
    taken.set(spot, shift + 1)
    const x = Math.min(
      Math.max(rect.right - 5 * k + shift * 26 * k, 4),
      innerWidth - 4 - 22 * k,
    )
    const y = Math.min(Math.max(rect.top + 5 * k, 4 + 22 * k), innerHeight - 4)
    pin.style.translate = `${x}px ${y - 22}px`
  }
  for (const [n, pin] of pins)
    if (!live.has(n)) {
      pin.remove()
      pins.delete(n)
    }
}

function postAnchors() {
  const items = markers.flatMap((marker) => {
    const rect = union(elementsOf(marker.n))
    return rect ? [{ n: marker.n, rect }] : []
  })
  const rung = last?.rungs[last.level]
  const box = picked.length ? union(picked) : rung ? union([rung.node]) : null
  const message = { items, ...(box ? { active: box } : {}) }
  const json = JSON.stringify(message, (_k, v) =>
    typeof v === 'number' ? Math.round(v * 10) / 10 : v,
  )
  if (json === lastAnchors) return
  lastAnchors = json
  post({ type: 'sketch:anchors', ...message })
}

function render() {
  frame = 0
  if (active && !editing) drawHover()
  drawSelected()
  drawPins()
  postAnchors()
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(render)
}

const observer = new MutationObserver((records) => {
  let changed = false
  for (const record of records) {
    const target =
      record.target instanceof Element
        ? record.target
        : record.target.parentElement
    if (target?.closest('[data-sketch-overlay]')) continue
    changed = true
    if (record.type !== 'attributes') structGen++
  }
  if (!changed) return
  gen++
  schedule()
})
observer.observe(document.documentElement, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
})

function finishEdit(save = false) {
  if (!editing) return
  const { node, children, editable, ref, oldText } = editing
  const newText = normalize(node.textContent ?? '')
  editing = null
  node.replaceChildren(...children)
  if (editable === null) node.removeAttribute('contenteditable')
  else node.setAttribute('contenteditable', editable)
  node.removeEventListener('blur', blurEdit)
  if (save && newText !== oldText)
    post({ type: 'sketch:text-edit', ref, oldText, newText })
}
const blurEdit = () => finishEdit()
const ignoreOverlay = (target: EventTarget | null): target is Element =>
  target instanceof Element && !target.closest('[data-sketch-overlay]')

function move(event: MouseEvent) {
  // On a pin the page element last under the pointer is stale: drop it with its outline.
  if (
    event.target instanceof Element &&
    event.target.closest('[data-sketch-marker]')
  ) {
    if (pointer) {
      pointer = null
      hideHover()
    }
    return
  }
  if (editing || !ignoreOverlay(event.target)) return
  pointer = event.target
  mx = event.clientX
  my = event.clientY
  schedule()
}

function block(event: Event) {
  if (!ignoreOverlay(event.target) || editing?.node.contains(event.target))
    return
  event.preventDefault()
  event.stopImmediatePropagation()
}

function click(event: MouseEvent) {
  if (!ignoreOverlay(event.target)) return
  if (editing?.node.contains(event.target)) {
    event.stopImmediatePropagation()
    return
  }
  event.preventDefault()
  event.stopImmediatePropagation()
  if (event.detail > 1) return
  const el = event.target
  // Resolve from the click itself, never from the last hover frame or a cache older than the DOM.
  described.delete(el)
  const target = targetFor(el)
  const level = hover?.el === el ? hover.level : 0
  const rung = target.rungs[level]
  const built =
    !target.library && rung ? build(rung, target.fallback, true) : null
  if (!built || !rung) {
    post({ type: 'sketch:library' })
    return
  }
  last = { id: uid(), rungs: target.rungs, level, fallback: target.fallback }
  picked = event.shiftKey ? [...picked, rung.node] : [rung.node]
  post({
    type: 'sketch:selected',
    ref: built.ref,
    add: event.shiftKey,
    pickId: last.id,
  })
  schedule()
}

function doubleClick(event: MouseEvent) {
  if (!ignoreOverlay(event.target)) return
  event.preventDefault()
  event.stopImmediatePropagation()
  finishEdit()
  described.delete(event.target)
  const target = targetFor(event.target)
  const rung = target.rungs[0]
  const built =
    !target.library && rung ? build(rung, target.fallback, true) : null
  if (!built?.owner) {
    if (!built) post({ type: 'sketch:library' })
    return
  }
  if (last?.id) {
    post({ type: 'sketch:retract', pickId: last.id })
    picked = picked.slice(0, -1)
    last = null
    schedule()
  }
  const node = built.owner
  editing = {
    node,
    children: [...node.childNodes],
    editable: node.getAttribute('contenteditable'),
    ref: built.ref,
    oldText: normalize(node.textContent ?? ''),
  }
  // Edit a temporary text node; React must get its original children back for HMR and events.
  node.textContent = editing.oldText
  node.contentEditable = 'plaintext-only'
  node.addEventListener('blur', blurEdit)
  node.focus()
  const range = document.createRange()
  range.selectNodeContents(node)
  window.getSelection()?.removeAllRanges()
  window.getSelection()?.addRange(range)
}

// Climbs or descends the ladder: hover when no note is open, the open pick with Alt.
function step(direction: 'up' | 'down', alt: boolean) {
  const delta = direction === 'up' ? 1 : -1
  if (alt) {
    if (!last) return
    const level = last.level + delta
    const rung = last.rungs[level]
    const built =
      rung && build(rung, level === 0 ? last.fallback : undefined, true)
    if (!rung || !built) return
    last = { ...last, level }
    picked = [...picked.slice(0, -1), rung.node]
    post({
      type: 'sketch:selected',
      ref: built.ref,
      add: false,
      replace: true,
      pickId: last.id,
    })
  } else if (hover && !hover.target.library) {
    hover.level = Math.min(
      Math.max(hover.level + delta, 0),
      hover.target.rungs.length - 1,
    )
  } else return
  schedule()
}

function keydown(event: KeyboardEvent) {
  if (editing) {
    if (
      (event.key === 'Enter' || event.key === 'Escape') &&
      !event.isComposing
    ) {
      event.preventDefault()
      event.stopImmediatePropagation()
      finishEdit(event.key === 'Enter')
    }
    // The app's own key handlers (an MRT header sorts on Space) must not eat typed text.
    else event.stopImmediatePropagation()
    return
  }
  const target = event.target
  if (
    target instanceof Element &&
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    )
  )
    return
  if (
    event.code === 'KeyV' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.repeat
  ) {
    event.preventDefault()
    post({ type: 'sketch:toggle' })
  } else if (active && event.key === 'Escape') {
    event.preventDefault()
    post({ type: 'sketch:exit' })
  } else if (active && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
    event.preventDefault()
    event.stopImmediatePropagation()
    step(event.key === 'ArrowUp' ? 'up' : 'down', event.altKey)
  }
}

const BLOCKED = [
  'pointerdown',
  'pointerup',
  'mousedown',
  'mouseup',
  'contextmenu',
  'submit',
  'auxclick',
] as const
const leave = (event: Event) => {
  // Capture listeners also see every descendant's mouseleave/blur; only the document and window count.
  if (event.target !== document.documentElement && event.target !== window)
    return
  pointer = null
  hideHover()
}

function setActive(value: boolean) {
  if (active === value) return
  active = value
  const listeners: [string, EventListener, EventTarget][] = [
    ['mousemove', move as EventListener, window],
    ['click', click as EventListener, window],
    ['dblclick', doubleClick as EventListener, window],
    ...BLOCKED.map(
      (name) => [name, block, window] as [string, EventListener, EventTarget],
    ),
    ['mouseleave', leave, document.documentElement],
    ['blur', leave, window],
  ]
  for (const [name, handler, host] of listeners) {
    if (active) host.addEventListener(name, handler, true)
    else host.removeEventListener(name, handler, true)
  }
  if (active) {
    blockStyle = document.createElement('style')
    blockStyle.dataset.sketchOverlay = ''
    blockStyle.textContent =
      '*{cursor:default!important;user-select:none!important}[contenteditable]{cursor:text!important;user-select:text!important}'
    document.head.append(blockStyle)
  } else {
    blockStyle?.remove()
    blockStyle = null
    finishEdit()
    pointer = null
    hideHover(true)
    picked = []
    last = null
    schedule()
  }
}

function reportRoute() {
  const base = /^\/demo\/[^/]+/.exec(location.pathname)?.[0]
  if (base)
    post({
      type: 'sketch:route',
      path: (location.pathname.slice(base.length) || '/') + location.search,
    })
}
for (const method of ['pushState', 'replaceState'] as const) {
  const original = history[method]
  history[method] = function (...args: Parameters<History[typeof method]>) {
    original.apply(this, args)
    reportRoute()
  }
}

function validRef(ref: unknown): ref is PickedRef {
  if (!ref || typeof ref !== 'object') return false
  const value = ref as PickedRef
  return (
    ['file', 'component', 'tag', 'label'].every(
      (key) => typeof value[key as keyof PickedRef] === 'string',
    ) &&
    Number.isInteger(value.line) &&
    value.line >= 0 &&
    Number.isInteger(value.col) &&
    value.col >= 0 &&
    (value.key === undefined || typeof value.key === 'string') &&
    (value.occurrence === undefined ||
      (Number.isSafeInteger(value.occurrence) && value.occurrence > 0)) &&
    (value.path === undefined ||
      (Array.isArray(value.path) &&
        value.path.length <= 32 &&
        value.path.every(
          (step) => Number.isInteger(step) && step >= 0 && step <= 500,
        )))
  )
}

function flash() {
  for (const box of selectedBoxes.values())
    box.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], {
      duration: 300,
      iterations: 2,
    })
}

window.addEventListener('message', (event) => {
  if (
    event.source !== window.parent ||
    !event.data ||
    typeof event.data !== 'object'
  )
    return
  const message = event.data as ToPreview
  switch (message.type) {
    case 'sketch:activate':
      setActive(true)
      break
    case 'sketch:deactivate':
      setActive(false)
      break
    case 'sketch:clear':
      finishEdit()
      pointer = null
      hideHover(true)
      last = null
      picked = []
      markers = []
      selectedBoxes.clear()
      pins.clear()
      lastAnchors = ''
      overlay?.remove()
      overlay = null
      break
    case 'sketch:markers':
      if (
        !Array.isArray(message.markers) ||
        !message.markers.every(
          (marker) =>
            marker &&
            Number.isInteger(marker.n) &&
            marker.n > 0 &&
            Array.isArray(marker.refs) &&
            (marker.note === undefined || typeof marker.note === 'string') &&
            marker.refs.every(validRef) &&
            (marker.status === undefined ||
              marker.status === 'done' ||
              marker.status === 'not_done'),
        )
      )
        return
      markers = message.markers
      markerEls = { gen: -1, map: new Map() }
      // Only unsent items keep a selection outline; the tray emptying clears the rest.
      if (!markers.some((marker) => marker.status === undefined)) {
        picked = []
        last = null
      }
      schedule()
      break
    case 'sketch:scale':
      if (
        typeof message.scale !== 'number' ||
        !(message.scale > 0) ||
        message.scale > 4
      )
        return
      scale = message.scale
      root().style.setProperty('--k', String(1 / scale))
      schedule()
      break
    case 'sketch:pins':
      pinsVisible = !!message.visible
      overlay?.toggleAttribute('data-sketch-pins-hidden', !pinsVisible)
      break
    case 'sketch:key':
      if (active && (message.key === 'up' || message.key === 'down'))
        step(message.key, !!message.alt)
      break
    case 'sketch:focus': {
      const els = Number.isInteger(message.n) ? elementsOf(message.n) : []
      if (!els[0]) return
      els[0].scrollIntoView({
        block: 'center',
        behavior: reduced() ? 'auto' : 'smooth',
      })
      picked = els
      const first = pickVisual(els[0])
      last = first ? { id: '', rungs: ladder(first), level: 0 } : null
      render()
      requestAnimationFrame(flash)
      break
    }
    case 'sketch:navigate': {
      const base = /^\/demo\/[^/]+/.exec(location.pathname)?.[0]
      if (
        !base ||
        typeof message.path !== 'string' ||
        !message.path.startsWith('/') ||
        message.path.startsWith('//')
      )
        return
      const url = new URL(base + message.path, location.origin)
      if (
        url.origin !== location.origin ||
        !url.pathname.startsWith(base + '/')
      )
        return
      history.pushState({}, '', url.pathname + url.search)
      window.dispatchEvent(
        new PopStateEvent('popstate', { state: history.state }),
      )
      break
    }
  }
})
window.addEventListener('keydown', keydown, true)
window.addEventListener('scroll', schedule, true)
window.addEventListener('resize', schedule)
window.addEventListener('popstate', reportRoute)
post({ type: 'sketch:ready' })
reportRoute()
