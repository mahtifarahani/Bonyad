import type { SourceLoc } from './source-map'

import { sourceMap } from './source-map'

export interface Fiber {
  tag: number
  key: string | null
  memoizedProps: Record<string, unknown> | null
  stateNode: Element | { current: Fiber } | null
  return: Fiber | null
  child: Fiber | null
  sibling: Fiber | null
  alternate: Fiber | null
}

export interface Resolved {
  fiber: Fiber
  loc: SourceLoc
  hosts: Element[]
  rect: DOMRect | null
  key?: string
}

function attached(node: Node, prefix: string): Fiber | null {
  const key = Object.keys(node).find((key) => key.startsWith(prefix))
  return key ? (node as unknown as Record<string, Fiber>)[key] : null
}

export function roots(): Fiber[] {
  const result = new Set<Fiber>()
  for (const node of document.querySelectorAll('*')) {
    const root = attached(node, '__reactContainer$')?.stateNode
    if (root && 'current' in root && root.current) result.add(root.current)
  }
  return [...result]
}

function* walk(fiber: Fiber): Generator<Fiber> {
  yield fiber
  for (let child = fiber.child; child; child = child.sibling) yield* walk(child)
}

// A row key sits on library fibers between the match and the next demo JSX above it;
// a key written on outer demo JSX does not tell rows apart.
function nearestKey(fiber: Fiber): string | undefined {
  if (fiber.key !== null) return fiber.key
  for (let current = fiber.return; current; current = current.return) {
    if (current.memoizedProps && sourceMap().has(current.memoizedProps))
      return undefined
    if (current.key !== null) return current.key
  }
}

function hostNodes(fiber: Fiber): Element[] {
  if (fiber.tag === 5)
    return fiber.stateNode instanceof Element ? [fiber.stateNode] : []
  const hosts: Element[] = []
  for (let child = fiber.child; child; child = child.sibling)
    hosts.push(...hostNodes(child))
  return hosts
}

// hosts and rect walk the whole subtree; hover only needs the source location, so they stay lazy.
function resolved(fiber: Fiber): Resolved | null {
  const loc = fiber.memoizedProps && sourceMap().get(fiber.memoizedProps)
  if (!loc || loc.component === 'MiniPanel') return null
  let hosts: Element[] | undefined
  let rect: DOMRect | null | undefined
  return {
    fiber,
    loc,
    get hosts() {
      if (hosts) return hosts
      // A stale twin can list unmounted nodes; fall back to the other copy of the fiber.
      hosts = hostNodes(fiber)
      if (fiber.alternate && hosts.some((node) => !node.isConnected))
        hosts = hostNodes(fiber.alternate)
      return hosts
    },
    get rect() {
      if (rect !== undefined) return rect
      const boxes = this.hosts.map((node) => node.getBoundingClientRect())
      if (!boxes.length) return (rect = null)
      const left = Math.min(...boxes.map((box) => box.left))
      const top = Math.min(...boxes.map((box) => box.top))
      const right = Math.max(...boxes.map((box) => box.right))
      const bottom = Math.max(...boxes.map((box) => box.bottom))
      return (rect = new DOMRect(left, top, right - left, bottom - top))
    },
    key: nearestKey(fiber),
  }
}

function ancestor(fiber: Fiber | null): Resolved | null {
  for (let current = fiber; current; current = current.return) {
    if (!current.memoizedProps || !sourceMap().has(current.memoizedProps))
      continue
    return resolved(current)
  }
  return null
}

export function resolveNode(node: Node | null): Resolved | null {
  let fiber: Fiber | null = null
  let owner: Node | null = null
  for (let current = node; current && !fiber; current = current.parentNode) {
    fiber = attached(current, '__reactFiber$')
    owner = current
  }
  if (!fiber || !owner) return null
  // The DOM expando may point at the alternate after a commit; React stores the latest props on
  // the node, so the twin whose memoizedProps match them is the current one. O(1), no tree walk.
  const latest = Object.keys(owner).find((key) =>
    key.startsWith('__reactProps$'),
  )
  const props = latest
    ? (owner as unknown as Record<string, unknown>)[latest]
    : undefined
  const current =
    fiber.memoizedProps === props ? fiber : (fiber.alternate ?? fiber)
  return ancestor(current)
}

export function findBySource(
  file: string,
  line: number,
  col: number,
  key?: string,
  occurrence = 0,
): Resolved | null {
  for (const fiber of sourceFibers(file, line, col, key)) {
    if (occurrence-- === 0) return resolved(fiber)
  }
  return null
}

function* sourceFibers(
  file: string,
  line: number,
  col: number,
  key?: string,
): Generator<Fiber> {
  for (const root of roots()) {
    for (const fiber of walk(root)) {
      const loc = fiber.memoizedProps && sourceMap().get(fiber.memoizedProps)
      if (loc?.file !== file || loc.line !== line || loc.col !== col) continue
      if (key !== undefined && nearestKey(fiber) !== key) continue
      if (loc.component !== 'MiniPanel') yield fiber
    }
  }
}

export function sourceOccurrence({
  fiber,
  loc,
  key,
}: Resolved): number | undefined {
  let index = 0
  for (const candidate of sourceFibers(loc.file, loc.line, loc.col, key)) {
    if (candidate === fiber || candidate === fiber.alternate)
      return index || undefined
    index++
  }
}

// After an edit moves an element, its old line no longer matches: take the same component in
// the same file at the nearest line, within 50 lines; farther means the source is gone.
export function findMoved(
  file: string,
  line: number,
  component: string,
  key?: string,
  occurrence?: number,
): Resolved | null {
  let best: Resolved | null = null
  let distance = 51
  for (const root of roots()) {
    for (const fiber of walk(root)) {
      const loc = fiber.memoizedProps && sourceMap().get(fiber.memoizedProps)
      if (loc?.file !== file || loc.component !== component) continue
      if (key !== undefined && nearestKey(fiber) !== key) continue
      const match = Math.abs(loc.line - line) < distance && resolved(fiber)
      if (match) {
        best = match
        distance = Math.abs(loc.line - line)
      }
    }
  }
  return best && occurrence !== undefined
    ? findBySource(file, best.loc.line, best.loc.col, key, occurrence)
    : best
}
