'use client'

import type { MenuOpenChangeReason } from '@ui-sdk/react/menu'
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react'

import { allowBackdropAnimation } from '@/components/bonyad/shared/backdrop-animation'

/** Below this width every overlay is a drawer at the bottom; the same line as `useIsMobile`. */
const PHONE = '(max-width: 767px)'

const subscribe = (onChange: () => void) => {
  allowBackdropAnimation()
  const query = window.matchMedia(PHONE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Whether an overlay opens as a drawer: UI SDK's `presentation="sheet"`. Its own `"auto"` also asks
 * for a touch screen; Bonyad's rule is the width alone. Right from the first render, for an overlay
 * that mounts open (`useIsMobile` learns it one render later).
 */
export function usePhoneDrawer() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  )
}

/** The strip at the top that shows the grip, in px: the top border in `phone-drawer.css`. */
const GRIP_HEIGHT = 20
/** How far a pull must go to close the drawer, in px (at most half of it), or how fast, in px/ms. */
const CLOSE_DISTANCE = 96
const CLOSE_SPEED = 0.6

/**
 * For a popup UI SDK never presents as a sheet: a confirm, a context menu, a menubar's menu, a
 * navigation menu. Put first inside it: on phones the popup is a drawer (`phone-drawer.css`), and
 * this lets a finger pull it down (or tap beside a confirm) to close it, and keeps it above the
 * on-screen keyboard. It renders nothing visible: the stylesheet paints the grip. Inside a UI SDK
 * sheet it does nothing.
 */
export function PhoneDrawerGrip() {
  const ref = useRef<HTMLSpanElement>(null)
  useDragToClose(ref)
  useEffect(followKeyboard, [])
  return <span ref={ref} hidden data-slot="phone-drawer-grip" />
}

/** Puts the grip before a part's `children`, which may be a function of its state. */
export function withPhoneDrawerGrip<State>(
  children: ReactNode | ((state: State) => ReactNode),
) {
  const grip = <PhoneDrawerGrip />
  if (typeof children !== 'function')
    return (
      <>
        {grip}
        {children}
      </>
    )
  return (state: State) => (
    <>
      {grip}
      {children(state)}
    </>
  )
}

type SubmenuChange = { reason: MenuOpenChangeReason; cancel: () => void }

/** A submenu's drawer opens on a tap, never because the pointer passed over its row. */
export function useSubmenuPress<Details extends SubmenuChange>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  const phone = usePhoneDrawer()
  return (open: boolean, details: Details) => {
    if (phone && details.reason === 'trigger-hover') details.cancel()
    else onOpenChange?.(open, details)
  }
}

function useDragToClose(ref: RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    const popup = ref.current?.parentElement
    if (!popup || popup.dataset.presentation === 'sheet') return

    // Escape is the one way every overlay closes by itself, with its own guards and focus.
    const dismiss = () =>
      ref.current?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      )

    let start: { x: number; y: number; time: number } | null = null
    let pulled = 0

    const begin = (x: number, y: number, target: EventTarget | null) => {
      if (!window.matchMedia?.(PHONE).matches) return
      if (!(target instanceof Element) || drawerOf(target) !== popup) return
      const onGrip = y - popup.getBoundingClientRect().top <= GRIP_HEIGHT
      if (!onGrip && !canPullFrom(target, popup)) return
      start = { x, y, time: performance.now() }
      pulled = 0
    }

    /** Follows the finger; says whether the drawer, not the page, takes this move. */
    const move = (x: number, y: number) => {
      if (!start) return false
      const down = y - start.y
      if (!pulled) {
        if (Math.abs(x - start.x) > Math.abs(down) || down < 0) {
          start = null
          return false
        }
        if (down < 6) return false
      }
      pulled = Math.max(1, down)
      popup.dataset.pulling = ''
      popup.style.setProperty('--drawer-pull', `${pulled}px`)
      return true
    }

    const end = (cancelled: boolean) => {
      if (!start) return
      const speed = pulled / Math.max(1, performance.now() - start.time)
      const close =
        !cancelled &&
        (pulled > Math.min(CLOSE_DISTANCE, popup.offsetHeight / 2) ||
          (pulled > 24 && speed > CLOSE_SPEED))
      start = null
      if (close) dismiss()
      delete popup.dataset.pulling
      popup.style.removeProperty('--drawer-pull')
    }

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (event.touches.length === 1 && touch)
        begin(touch.clientX, touch.clientY, event.target)
      else end(true)
    }
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (touch && move(touch.clientX, touch.clientY) && event.cancelable)
        event.preventDefault()
    }
    const onTouchEnd = () => end(false)
    const onTouchCancel = () => end(true)

    // A mouse in a narrow window pulls by the grip only, so text can still be selected.
    const onMouseDown = (event: MouseEvent) => {
      const top = popup.getBoundingClientRect().top
      if (event.button !== 0 || event.clientY - top > GRIP_HEIGHT) return
      begin(event.clientX, event.clientY, event.target)
    }
    const onMouseMove = (event: MouseEvent) => {
      if (move(event.clientX, event.clientY)) event.preventDefault()
    }

    // A confirm ignores a press outside it, but a drawer that stays open under a tap feels stuck.
    // UI SDK keeps the click of such a press to itself; its pointer events still arrive.
    const overlay = popup.parentElement?.querySelector(
      ':scope > [data-slot="alert-dialog-backdrop"]',
    )
    const onOverlayPress = () => {
      if (window.matchMedia?.(PHONE).matches) dismiss()
    }

    overlay?.addEventListener('pointerup', onOverlayPress)
    popup.addEventListener('touchstart', onTouchStart, { passive: true })
    popup.addEventListener('touchmove', onTouchMove, { passive: false })
    popup.addEventListener('touchend', onTouchEnd)
    popup.addEventListener('touchcancel', onTouchCancel)
    popup.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onTouchEnd)
    return () => {
      overlay?.removeEventListener('pointerup', onOverlayPress)
      popup.removeEventListener('touchstart', onTouchStart)
      popup.removeEventListener('touchmove', onTouchMove)
      popup.removeEventListener('touchend', onTouchEnd)
      popup.removeEventListener('touchcancel', onTouchCancel)
      popup.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onTouchEnd)
    }
  }, [ref])
}

/** The nearest drawer around an element: a submenu's popup is inside its parent menu's. */
function drawerOf(target: Element): Element | null {
  for (let node: Element | null = target; node; node = node.parentElement)
    if (node.querySelector(':scope > [data-slot="phone-drawer-grip"]'))
      return node
  return null
}

/** A pull that starts on something with its own drag, or on a list that is scrolled, is not ours. */
function canPullFrom(target: Element, popup: Element): boolean {
  if (
    target.closest(
      'input, textarea, select, [contenteditable], [role="slider"], [data-slot="slider"], [data-slot="carousel"], [data-drawer-no-drag]',
    )
  )
    return false
  for (let node: Element | null = target; node; node = node.parentElement) {
    if (node.scrollTop > 0) return false
    if (node === popup) return true
  }
  return false
}

/** Open drawers; the last one to close stops watching the keyboard. */
let watchers = 0

/** Keeps `--keyboard-inset` equal to the height the on-screen keyboard covers. */
function followKeyboard() {
  const viewport = window.visualViewport
  if (!viewport) return
  const root = document.documentElement
  const update = () => {
    const covered =
      viewport.scale > 1
        ? 0
        : window.innerHeight - viewport.offsetTop - viewport.height
    // Browser bars also move the viewport by some pixels; a keyboard is much taller.
    root.style.setProperty(
      '--keyboard-inset',
      covered > 80 ? `${Math.round(covered)}px` : '0px',
    )
  }
  watchers += 1
  update()
  viewport.addEventListener('resize', update)
  viewport.addEventListener('scroll', update)
  return () => {
    viewport.removeEventListener('resize', update)
    viewport.removeEventListener('scroll', update)
    watchers -= 1
    if (watchers === 0) root.style.removeProperty('--keyboard-inset')
  }
}
