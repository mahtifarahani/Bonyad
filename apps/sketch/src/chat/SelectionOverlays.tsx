import type { AnchorRect, ToPreview } from '../../shared/selector-protocol'

import { AnimatePresence } from 'motion/react'

import { SelectBubble } from './SelectBubble'
import { SelectPeek } from './SelectPeek'
import { SelectToolbar } from './SelectToolbar'
import { displayLabel } from './tile-kinds'

export interface SelectionOverlaysProps {
  active: boolean
  count: number
  pinsHidden: boolean
  sendDisabled: boolean
  onTogglePins(): void
  onClear(): void
  onSend(): void
  onClose(): void
  peek: { n: number; rect?: AnchorRect } | null
  bubble: { n: number; created: boolean } | null
  markers: Extract<ToPreview, { type: 'sketch:markers' }>['markers']
  hasItem(n: number): boolean
  anchors: { items: { n: number; rect: AnchorRect }[]; active?: AnchorRect }
  scale: number
  logicalWidth: number
  height: number
  draft: string
  onDraftChange(value: string): void
  onSave(): void
  onCancel(): void
  onRetarget(key: 'up' | 'down'): void
}

export function SelectionOverlays({
  active,
  count,
  pinsHidden,
  sendDisabled,
  onTogglePins,
  onClear,
  onSend,
  onClose,
  peek,
  bubble,
  markers,
  hasItem,
  anchors,
  scale,
  logicalWidth,
  height,
  draft,
  onDraftChange,
  onSave,
  onCancel,
  onRetarget,
}: SelectionOverlaysProps) {
  const bounds = { w: logicalWidth * scale, h: height }
  const scaledRect = (box: AnchorRect): AnchorRect => ({
    x: box.x * scale,
    y: box.y * scale,
    w: box.w * scale,
    h: box.h * scale,
  })
  const peekMarker = peek && markers.find((item) => item.n === peek.n)
  const peekBox =
    peek && (anchors.items.find((item) => item.n === peek.n)?.rect ?? peek.rect)
  // An item whose element is gone from the page still opens its bubble, at the top.
  const bubbleBox = bubble
    ? (anchors.items.find((item) => item.n === bubble.n)?.rect ??
      anchors.active ?? { x: 0, y: 0, w: logicalWidth, h: 0 })
    : null
  return (
    <>
      <AnimatePresence>
        {active && (
          <SelectToolbar
            key="toolbar"
            count={count}
            pinsHidden={pinsHidden}
            sendDisabled={sendDisabled}
            onTogglePins={onTogglePins}
            onClear={onClear}
            onSend={onSend}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {peek && bubble?.n !== peek.n && peekMarker && peekBox && (
          <SelectPeek
            key={peek.n}
            rect={scaledRect(peekBox)}
            bounds={bounds}
            label={peekMarker.refs[0] ? displayLabel(peekMarker.refs[0]) : ''}
            note={peekMarker.note ?? ''}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {bubble && bubbleBox && hasItem(bubble.n) && (
          <SelectBubble
            key={`${bubble.n}`}
            rect={scaledRect(bubbleBox)}
            bounds={bounds}
            value={draft}
            onChange={onDraftChange}
            onSave={onSave}
            onCancel={onCancel}
            onRetarget={onRetarget}
          />
        )}
      </AnimatePresence>
    </>
  )
}
