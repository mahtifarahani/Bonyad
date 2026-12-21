import type { SelectionRef } from './protocol.ts'

export type PickedRef = Omit<SelectionRef, 'id' | 'snapshotTurn'>

export type ToPreview =
  | { type: 'sketch:activate' }
  | { type: 'sketch:deactivate' }
  | { type: 'sketch:clear' }
  | {
      type: 'sketch:markers'
      markers: {
        n: number
        refs: PickedRef[]
        status?: 'done' | 'not_done'
        note?: string
      }[]
    }
  | { type: 'sketch:navigate'; path: string }
  | { type: 'sketch:scale'; scale: number }
  | { type: 'sketch:focus'; n: number }
  | { type: 'sketch:pins'; visible: boolean }
  | { type: 'sketch:key'; key: 'up' | 'down'; alt: boolean }
  // Outline what an HMR update changed.
  | { type: 'sketch:flash'; enabled: boolean }
  // While the agent is mid-turn, a half-written file is expected; hide Vite's error overlay.
  | { type: 'sketch:quiet'; quiet: boolean }

export interface AnchorRect {
  x: number
  y: number
  w: number
  h: number
}

export type FromPreview =
  | { type: 'sketch:ready' }
  | { type: 'sketch:hover'; label: string | null }
  | {
      type: 'sketch:selected'
      ref: PickedRef
      add: boolean
      replace?: boolean
      pickId?: string
    }
  | { type: 'sketch:retract'; pickId: string }
  | {
      type: 'sketch:pin'
      n: number
      phase: 'hover' | 'leave' | 'open'
      rect?: AnchorRect
    }
  | {
      type: 'sketch:anchors'
      items: { n: number; rect: AnchorRect }[]
      active?: AnchorRect
    }
  | { type: 'sketch:library' }
  | { type: 'sketch:toggle' }
  | { type: 'sketch:exit' }
  | { type: 'sketch:route'; path: string }
  | {
      type: 'sketch:text-edit'
      ref: PickedRef
      oldText: string
      newText: string
    }
  // `updates` counts applied HMR updates since this document loaded.
  | {
      type: 'sketch:hmr'
      phase: 'update' | 'error' | 'reload' | 'disconnected'
      updates: number
    }
