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
import { withFirstChild } from '@/components/bonyad/shared/with-first-child'

/** Below this width every overlay is a drawer at the bottom; the same line as `useIsMobile`. */
const PHONE = '(max-width: 767px)'

/**
 * Typing in a drawer's search shortens its list. The drawer keeps the height it has at that moment
 * (`phone-drawer.css`), so the field doesn't move down with every letter.
 */
function holdSearchHeight({ target }: Event) {
  if (!window.matchMedia?.(PHONE).matches) return
  if (!(target instanceof Element)) return
  const drawer = target.closest<HTMLElement>(
    '[data-presentation="sheet"]:not([data-slot$="-viewport"])',
  )
  drawer?.style.setProperty('--drawer-held-height', `${drawer.offsetHeight}px`)
}

let phoneDrawerSubscribers = 0

const subscribe = (onChange: () => void) => {
  allowBackdropAnimation()
  // One listener for every drawer: attached on first subscriber and removed when the last leaves.
  // It runs before the list is filtered.
  if (phoneDrawerSubscribers === 0) {
    document.addEventListener('input', holdSearchHeight, true)
  }
  phoneDrawerSubscribers += 1
  const query = window.matchMedia(PHONE)
  query.addEventListener('change', onChange)
  return () => {
    query.removeEventListener('change', onChange)
    phoneDrawerSubscribers -= 1
    if (phoneDrawerSubscribers === 0) {
      document.removeEventListener('input', holdSearchHeight, true)
    }
  }
}

/**
 * Whether an overlay opens as a drawer: UI SDK's `presentation="sheet"`. Its own `"auto"` also asks
 * for a touch screen; Bonyad's rule is the width alone. Right from the first render, for an overlay
 * that mounts open.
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
  return withFirstChild(<PhoneDrawerGrip />, children)
}

type SubmenuChange = {
  reason: MenuOpenChangeReason
  event?: Event
  cancel: () => void
}

/**
 * A submenu takes the place of its menu's rows, so the drawer gets another height at once. Holds the
 * height it has now, then glides to the new one. Does nothing without a UI SDK sheet around the row.
 */
function glideToNewHeight(target: EventTarget | null | undefined) {
  if (!(target instanceof Element)) return
  const sheet = target.closest<HTMLElement>(
    '[data-presentation="sheet"]:not([data-nested], [data-slot$="-viewport"])',
  )
  if (!sheet || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return
  const from = sheet.offsetHeight
  sheet.style.height = `${from}px`
  requestAnimationFrame(() => {
    sheet.style.height = ''
    // The whole menu closes: it only slides out.
    if ('closed' in sheet.dataset) return
    const height = [`${from}px`, `${sheet.offsetHeight}px`]
    sheet.animate({ height }, { duration: 240, easing: EASE_DRAWER })
  })
}

/** `--ease-drawer` in theme.css; the Web Animations API takes no variable. */
const EASE_DRAWER = 'cubic-bezier(0.32, 0.72, 0, 1)'

/** A submenu's drawer opens on a tap, never because the pointer passed over its row. */
export function useSubmenuPress<Details extends SubmenuChange>(
  onOpenChange: ((open: boolean, details: Details) => void) | undefined,
) {
  const phone = usePhoneDrawer()
  return (open: boolean, details: Details) => {
    if (phone && details.reason === 'trigger-hover') return details.cancel()
    if (phone) glideToNewHeight(details.event?.target)
    onOpenChange?.(open, details)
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

    const detachMouseListeners = () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    const end = (cancelled: boolean) => {
      detachMouseListeners()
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

    const onMouseMove = (event: MouseEvent) => {
      if (move(event.clientX, event.clientY)) event.preventDefault()
    }
    const onMouseUp = () => end(false)

    // A mouse in a narrow window pulls by the grip only, so text can still be selected.
    const onMouseDown = (event: MouseEvent) => {
      const top = popup.getBoundingClientRect().top
      if (event.button !== 0 || event.clientY - top > GRIP_HEIGHT) return
      begin(event.clientX, event.clientY, event.target)
      if (!start) return
      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    }

    // A confirm ignores a press outside it, but a drawer that stays open under a tap feels stuck.
    // UI SDK keeps the click of a mouse press to itself; its pointer events still arrive. On touch,
    // dismissing on `pointerup` would let the browser's synthesized `click` land on the page below,
    // so swallow that single click (cleared as soon as the next press starts).
    const overlay = popup.parentElement?.querySelector(
      ':scope > [data-slot="alert-dialog-backdrop"]',
    )
    const onOverlayPress = (event: Event) => {
      if (!window.matchMedia?.(PHONE).matches) return
      if (event instanceof PointerEvent && event.pointerType === 'touch') {
        const timer = window.setTimeout(clear, 400)
        function clear() {
          window.clearTimeout(timer)
          window.removeEventListener('click', swallow, true)
          window.removeEventListener('pointerdown', clear, true)
        }
        function swallow(click: Event) {
          click.preventDefault()
          click.stopPropagation()
          clear()
        }
        window.addEventListener('click', swallow, true)
        window.addEventListener('pointerdown', clear, true)
      }
      dismiss()
    }

    overlay?.addEventListener('pointerup', onOverlayPress)
    popup.addEventListener('touchstart', onTouchStart, { passive: true })
    popup.addEventListener('touchmove', onTouchMove, { passive: false })
    popup.addEventListener('touchend', onTouchEnd)
    popup.addEventListener('touchcancel', onTouchCancel)
    popup.addEventListener('mousedown', onMouseDown)
    return () => {
      overlay?.removeEventListener('pointerup', onOverlayPress)
      popup.removeEventListener('touchstart', onTouchStart)
      popup.removeEventListener('touchmove', onTouchMove)
      popup.removeEventListener('touchend', onTouchEnd)
      popup.removeEventListener('touchcancel', onTouchCancel)
      popup.removeEventListener('mousedown', onMouseDown)
      detachMouseListeners()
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
