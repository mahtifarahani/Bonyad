// Pure rules deciding which changed elements get an outline after an HMR update.
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}
export interface Item<T> {
  el: T
  box: Box
}

export const MAX_RECTS = 24
export const MAX_COVERAGE = 0.55

// Base UI marks interaction with data-* attributes, which signature() ignores; no class churn remains.
const CLASS_CHURN = /^(?:animate-in|animate-out|fade-in|fade-out)(?:-\d+)?$/

// What an edit can change on an element: its own text, its classes (minus interaction churn)
// and its label. style, tabindex, data-* and other aria-* change on interaction, not on edits.
export function signature(
  text: string,
  className: string,
  label: string | null,
) {
  const classes = className
    .split(/\s+/)
    .filter((token) => token && !CLASS_CHURN.test(token))
    .sort()
  return `${text}\u0000${classes.join(' ')}\u0000${label ?? ''}`
}

// Keys that are new or whose signature differs between two snapshots of the same page.
export function changedKeys(
  before: Map<string, string>,
  after: Map<string, string>,
) {
  return [...after]
    .filter(([key, sig]) => before.get(key) !== sig)
    .map(([key]) => key)
}

export const visibleBox = (box: Box, width: number, height: number) =>
  box.right > box.left &&
  box.bottom > box.top &&
  box.right > 0 &&
  box.bottom > 0 &&
  box.left < width &&
  box.top < height

// Share of the viewport covered by the union of the boxes, sampled on a coarse grid.
function coverage(boxes: Box[], width: number, height: number) {
  const n = 40
  let hit = 0
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = ((i + 0.5) / n) * width
      const y = ((j + 0.5) / n) * height
      if (
        boxes.some(
          (b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom,
        )
      )
        hit++
    }
  return hit / (n * n)
}

export function reduce<T>(
  items: Item<T>[],
  contains: (ancestor: T, node: T) => boolean,
  width: number,
  height: number,
): { mode: 'none' } | { mode: 'glow' } | { mode: 'rects'; items: Item<T>[] } {
  const kept = items.filter(
    (item) =>
      visibleBox(item.box, width, height) &&
      !items.some(
        (other) =>
          other !== item && other.el !== item.el && contains(other.el, item.el),
      ),
  )
  const unique = kept.filter(
    (item, i) => kept.findIndex((o) => o.el === item.el) === i,
  )
  if (!unique.length) return { mode: 'none' }
  if (
    unique.length > MAX_RECTS ||
    coverage(
      unique.map((i) => i.box),
      width,
      height,
    ) > MAX_COVERAGE
  )
    return { mode: 'glow' }
  return { mode: 'rects', items: unique }
}
