'use client'

import type { PopoverContentProps } from '@ui-sdk/react/popover'
import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { usePhoneDrawer } from '@/components/bonyad/shared/phone-drawer'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from '@/components/ui/popover'
import { useUiStrings } from '@/lib/ui-strings'

/** The space around the lit element, in px. */
const PADDING = 6
/** The gap between the lit element and the card, in px. */
const GAP = 8
/** The space the card keeps from the window's edges, in px: UI SDK's `collisionPadding`. */
const EDGE = 8
/** Room for a sticky header over an element that is scrolled into view, in px. */
const HEADER = 80

/**
 * One step of a `Tour`: what to say, and the element it is about.
 *
 * @example
 * const step: TourStep = {
 *   target: '[data-tour="search"]',
 *   title: 'Search',
 *   description: 'Find an order by its number.',
 * }
 */
type TourStep = {
  /**
   * A CSS selector for the element to light up. A step whose element is not on the page, or is hidden,
   * is left out. Without a `target` the card is in the middle, as for a welcome.
   */
  target?: string
  title: React.ReactNode
  description?: React.ReactNode
  /** The side of the element the card prefers. `bottom` by default. */
  side?: PopoverContentProps['side']
  /** How the card lines up with the element. `center` by default. */
  align?: PopoverContentProps['align']
}

type TourProps = {
  /** The steps, in order. */
  steps: TourStep[]
  /** Whether the tour is showing. It starts at the first step each time it opens. */
  open: boolean
  /** Runs with `false` when the tour ends: at its last step, by Skip, or by Escape. */
  onOpenChange: (open: boolean) => void
  /** Runs when the visitor reaches the end, before `onOpenChange`. Not after Skip or Escape. */
  onFinish?: () => void
  /** Classes for the card. */
  className?: string
}

/**
 * A guided tour of a page: it dims the page, lights up one element after another, and explains each
 * in a card beside it, with Next, Previous and Skip.
 *
 * The page can't be used while it is open. A press beside the card doesn't end it on a computer; on a
 * phone the card is a drawer, which closes as every drawer does. Remember in your app that someone has
 * seen it, and open it once the elements are on the page.
 *
 * @example
 * const [open, setOpen] = React.useState(false)
 *
 * <Button data-tour="new-order">New order</Button>
 * <Tour
 *   open={open}
 *   onOpenChange={setOpen}
 *   steps={[
 *     { title: 'Welcome', description: 'A short look around.' },
 *     { target: '[data-tour="new-order"]', title: 'Add an order here' },
 *   ]}
 * />
 */
function Tour({ steps, open, onOpenChange, onFinish, className }: TourProps) {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()
  const phone = usePhoneDrawer()
  const card = React.useRef<HTMLDivElement>(null)
  const next = React.useRef<HTMLButtonElement>(null)

  const present = usePresentSteps(steps, open)
  const [current, setCurrent] = React.useState(0)
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setCurrent(0)
  }
  // An element can leave the page during its step: go on with the next one, or the last there is.
  const index = present.find((step) => step >= current) ?? present.at(-1)
  const step = index === undefined ? undefined : steps[index]
  const position = index === undefined ? -1 : present.indexOf(index)
  const isLast = position === present.length - 1
  const target = step?.target

  const showing = open && !!step
  const anchor = React.useMemo(
    () => ({
      getBoundingClientRect: () =>
        anchorRect(find(target), card.current, step?.side),
    }),
    [target, step?.side],
  )

  React.useEffect(() => {
    if (showing) scrollToTarget(find(target), card.current)
  }, [showing, target, phone])

  const go = (to: number | undefined) => {
    if (to === undefined) return
    setCurrent(to)
    // Previous is not there on the first step, and must not take the focus with it.
    if (to === present[0]) next.current?.focus()
  }

  return (
    <>
      {showing && <Spotlight target={target} card={card} phone={phone} />}
      <Popover
        modal
        open={showing}
        onOpenChange={(value, details) => {
          if (!phone && details.reason === 'outside-press')
            return details.cancel()
          onOpenChange(value)
        }}
      >
        <PopoverContent
          ref={card}
          data-tour-card=""
          anchor={anchor}
          side={step?.side}
          align={step?.align}
          sideOffset={GAP}
          initialFocus={() => next.current}
          className={cn('w-80', className)}
        >
          {step && (
            <>
              <PopoverHeader aria-live="polite">
                {present.length > 1 && (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {strings['{value} of {max}']
                      .replace('{value}', formatNumber(position + 1))
                      .replace('{max}', formatNumber(present.length))}
                  </p>
                )}
                <PopoverTitle>{step.title}</PopoverTitle>
                {step.description && (
                  <PopoverDescription>{step.description}</PopoverDescription>
                )}
              </PopoverHeader>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {!isLast && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="me-auto"
                    onClick={() => onOpenChange(false)}
                  >
                    {strings.Skip}
                  </Button>
                )}
                {position > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => go(present[position - 1])}
                  >
                    {strings.Previous}
                  </Button>
                )}
                <Button
                  ref={next}
                  size="sm"
                  onClick={() => {
                    if (!isLast) return go(present[position + 1])
                    onFinish?.()
                    onOpenChange(false)
                  }}
                >
                  {isLast ? strings.Finish : strings.Next}
                </Button>
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>
    </>
  )
}

/** The dimmed page with a hole over the element. The hole follows the element while it moves. */
function Spotlight({
  target,
  card,
  phone,
}: {
  target: string | undefined
  card: React.RefObject<HTMLDivElement | null>
  phone: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  // In the browser's top layer, over an open dialog too. The card opens after it, so it is above.
  React.useLayoutEffect(() => ref.current?.showPopover?.(), [])
  React.useLayoutEffect(
    () =>
      everyFrame(() => {
        const rect = litRect(find(target))
        if (ref.current)
          Object.assign(ref.current.style, {
            left: `${rect.x}px`,
            top: `${rect.y}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          })
        // See phone-drawer.css.
        card.current?.style.setProperty(
          '--tour-lift',
          `${phone && target ? drawerLift(rect, card.current) : 0}px`,
        )
      }),
    [target, card, phone],
  )
  return createPortal(
    <div
      ref={ref}
      aria-hidden="true"
      popover="manual"
      data-slot="tour-spotlight"
      className={cn(
        'pointer-events-none fixed inset-auto m-0 overflow-visible rounded-lg border-0 bg-transparent p-0 shadow-[0_0_0_200vmax_var(--overlay-scrim)] transition-[left,top,width,height] duration-200 ease-out animate-in fade-in-0 motion-reduce:transition-none',
        target && 'outline-2 outline-primary',
      )}
    />,
    document.body,
  )
}

/** The indexes of the steps that can be shown now. Watched, since a page can still be loading. */
function usePresentSteps(steps: TourStep[], open: boolean) {
  const [present, setPresent] = React.useState<number[]>([])
  React.useLayoutEffect(() => {
    if (!open) return
    return everyFrame(() => {
      const now = steps.flatMap(({ target }, index) =>
        !target || find(target) ? [index] : [],
      )
      setPresent((before) => (before.join() === now.join() ? before : now))
    })
  }, [steps, open])
  return present
}

/** Runs now and then on every frame, until the returned function is called. */
function everyFrame(run: () => void) {
  let frame = 0
  const tick = () => {
    run()
    frame = requestAnimationFrame(tick)
  }
  tick()
  return () => cancelAnimationFrame(frame)
}

/** The first element of a selector that is not hidden: a page may have one for phones and one not. */
function find(target: string | undefined) {
  if (!target) return undefined
  return [...document.querySelectorAll(target)].find(
    (element) => element.checkVisibility?.() ?? true,
  )
}

/** The element with some space around it; the middle of the window without one. */
function litRect(element: Element | undefined) {
  if (!element)
    return new DOMRect(window.innerWidth / 2, window.innerHeight / 2, 0, 0)
  const { x, y, width, height } = element.getBoundingClientRect()
  return new DOMRect(
    x - PADDING,
    y - PADDING,
    width + 2 * PADDING,
    height + 2 * PADDING,
  )
}

/**
 * Where the card hangs: the lit element, or, when the card fits on neither side of it, a line that
 * keeps the card in the window, over the element. Without an element the card is in the middle.
 */
function anchorRect(
  element: Element | undefined,
  card: HTMLElement | null,
  side: TourStep['side'] = 'bottom',
) {
  const rect = litRect(element)
  const { clientWidth, clientHeight } = document.documentElement
  const height = card?.offsetHeight ?? 0
  const width = card?.offsetWidth ?? 0
  if (!element)
    return new DOMRect(rect.x, (clientHeight - height) / 2 - GAP, 0, 0)
  if (side === 'top' || side === 'bottom') {
    const room = Math.max(rect.top, clientHeight - rect.bottom) - GAP - EDGE
    if (height <= room) return rect
    const y =
      side === 'top' ? EDGE + height + GAP : clientHeight - EDGE - height - GAP
    return new DOMRect(rect.x, y, rect.width, 0)
  }
  const room = Math.max(rect.left, clientWidth - rect.right) - GAP - EDGE
  if (width <= room) return rect
  const x =
    side === 'left' ? EDGE + width + GAP : clientWidth - EDGE - width - GAP
  return new DOMRect(x, rect.y, 0, rect.height)
}

/** Brings the element into the part of the page the card leaves free. */
function scrollToTarget(
  element: Element | undefined,
  card: HTMLElement | null,
) {
  if (!(element instanceof HTMLElement || element instanceof SVGElement)) return
  const { scrollMarginBlock } = element.style
  const below = (card?.offsetHeight ?? 0) + GAP + EDGE + PADDING
  element.style.scrollMarginBlock = `${HEADER}px ${below}px`
  element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  element.style.scrollMarginBlock = scrollMarginBlock
}

/** How far a phone's drawer goes up to leave an element at the bottom free, as a bottom navigation. */
function drawerLift(lit: DOMRect, card: HTMLElement) {
  const covered = lit.bottom > window.innerHeight - card.offsetHeight
  const lift = window.innerHeight - lit.top
  return covered && lift + card.offsetHeight < window.innerHeight ? lift : 0
}

export { Tour }
export type { TourProps, TourStep }
