'use client'

import * as React from 'react'
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from '@ui-sdk/react/primitive'
import { cn, tv, type VariantProps } from 'tailwind-variants'

import { useDirection } from '@/components/bonyad/direction'
import { useUiStrings } from '@/lib/ui-strings'

const bottomNavigationVariants = tv({
  base: 'w-full',
  variants: {
    variant: {
      floating:
        'pointer-events-none px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]',
      docked: '',
    },
    position: {
      fixed: 'fixed inset-x-0 bottom-0 z-40',
      sticky: 'sticky inset-x-0 bottom-0 z-30',
      static: 'relative',
    },
    mobileOnly: {
      true: 'md:hidden',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'floating',
    position: 'fixed',
    mobileOnly: false,
  },
})

const bottomNavigationSurfaceVariants = tv({
  base: 'relative w-full',
  variants: {
    variant: {
      floating:
        'pointer-events-auto mx-auto max-w-md rounded-2xl border border-border/80 bg-card/88 p-1.5 shadow-md ring-1 ring-border/20 dark:border-border/90 dark:bg-card/85',
      docked:
        'border-t border-border/80 bg-card/92 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))] shadow-sm dark:border-border/90 dark:bg-card/88',
    },
  },
  defaultVariants: {
    variant: 'floating',
  },
})

const bottomNavigationItemVariants = tv({
  base: 'group/bottom-nav-item relative z-1 flex min-h-12 min-w-12 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1.5 text-muted-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  variants: {
    variant: {
      default:
        'hover:text-foreground data-active:text-(--primary-hover) aria-[current=page]:text-(--primary-hover)',
      action:
        'mx-1.5 flex-none size-12 max-[374px]:mx-1 rounded-2xl bg-primary px-0 py-0 text-primary-foreground shadow-(--shadow-primary) hover:bg-(--primary-hover)',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const bottomNavigationBadgeVariants = tv({
  base: 'pointer-events-none absolute -top-1.5 -end-2.5 inline-flex items-center justify-center rounded-full font-semibold tabular-nums ring-2 ring-card',
  variants: {
    variant: {
      default:
        'h-4 min-w-4 bg-primary px-1 text-[11px] leading-none text-primary-foreground',
      destructive:
        'h-4 min-w-4 bg-destructive px-1 text-[11px] leading-none text-primary-foreground',
      dot: '-top-0.5 -end-0.5 size-2 bg-primary p-0',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type BottomNavigationVariant = NonNullable<
  VariantProps<typeof bottomNavigationVariants>['variant']
>
type BottomNavigationLabelVisibility = 'always' | 'active' | 'hidden'

type BottomNavigationContextValue = {
  variant: BottomNavigationVariant
  labelVisibility: BottomNavigationLabelVisibility
}

const BottomNavigationContext =
  React.createContext<BottomNavigationContextValue>({
    variant: 'floating',
    labelVisibility: 'always',
  })

type BottomNavigationProps = React.ComponentProps<'nav'> &
  VariantProps<typeof bottomNavigationVariants> & {
    /**
     * Controls when item labels are visible:
     * - `always`: icon and label on every item (default)
     * - `active`: smoothly reveals the label on the active item only
     * - `hidden`: compact icon-only dock (labels stay screen-reader accessible)
     */
    labelVisibility?: BottomNavigationLabelVisibility
    /** Classes applied to the inner frosted-glass bar surface. */
    surfaceClassName?: string
  }

/**
 * A mobile bottom navigation bar with a GPU-accelerated sliding active pill,
 * spring icon lift, tactile press physics, frosted-glass surface, full RTL/LTR
 * support, and Apple iOS safe-area spacing (`env(safe-area-inset-bottom)`).
 *
 * Add `viewport-fit=cover` to `<meta name="viewport">` so Safari on iPhone and
 * iPad exposes the home-indicator safe area inset automatically. Pass
 * `mobileOnly` to hide the bar on `md` viewports and above.
 *
 * @example
 * import {
 *   BottomNavigation,
 *   BottomNavigationBadge,
 *   BottomNavigationIcon,
 *   BottomNavigationItem,
 *   BottomNavigationLabel,
 *   BottomNavigationList,
 * } from '@bonyad/ui/bottom-navigation'
 * import { IconHome, IconPackage, IconUsers } from '@tabler/icons-react'
 *
 * <BottomNavigation mobileOnly variant="floating">
 *   <BottomNavigationList>
 *     <BottomNavigationItem isActive render={<Link to="/" />}>
 *       <BottomNavigationIcon><IconHome /></BottomNavigationIcon>
 *       <BottomNavigationLabel>داشبورد</BottomNavigationLabel>
 *     </BottomNavigationItem>
 *     <BottomNavigationItem render={<Link to="/orders" />}>
 *       <BottomNavigationIcon>
 *         <IconPackage />
 *         <BottomNavigationBadge>۳</BottomNavigationBadge>
 *       </BottomNavigationIcon>
 *       <BottomNavigationLabel>سفارش‌ها</BottomNavigationLabel>
 *     </BottomNavigationItem>
 *     <BottomNavigationItem render={<Link to="/customers" />}>
 *       <BottomNavigationIcon><IconUsers /></BottomNavigationIcon>
 *       <BottomNavigationLabel>مشتری‌ها</BottomNavigationLabel>
 *     </BottomNavigationItem>
 *   </BottomNavigationList>
 * </BottomNavigation>
 *
 * @example
 * // Full-width native docked bar with controlled state
 * <BottomNavigation variant="docked" labelVisibility="active">
 *   <BottomNavigationList>
 *     <BottomNavigationItem isActive={tab === 'home'} onClick={() => setTab('home')}>
 *       <BottomNavigationIcon><IconHome /></BottomNavigationIcon>
 *       <BottomNavigationLabel>خانه</BottomNavigationLabel>
 *     </BottomNavigationItem>
 *   </BottomNavigationList>
 * </BottomNavigation>
 */
function BottomNavigation({
  variant = 'floating',
  position = 'fixed',
  mobileOnly = false,
  labelVisibility = 'always',
  'aria-label': ariaLabel,
  className,
  surfaceClassName,
  children,
  ...props
}: BottomNavigationProps) {
  const uiStrings = useUiStrings()
  const resolvedLabel = ariaLabel ?? uiStrings['Bottom navigation']
  const contextValue = React.useMemo(
    () => ({ variant, labelVisibility }),
    [variant, labelVisibility],
  )

  return (
    <BottomNavigationContext value={contextValue}>
      <nav
        data-slot="bottom-navigation"
        data-variant={variant}
        data-position={position}
        data-label-visibility={labelVisibility}
        aria-label={resolvedLabel}
        className={cn(
          bottomNavigationVariants({ variant, position, mobileOnly }),
          className,
        )}
        {...props}
      >
        <div
          data-slot="bottom-navigation-surface"
          data-variant={variant}
          className={cn(
            bottomNavigationSurfaceVariants({ variant }),
            surfaceClassName,
          )}
        >
          {children}
        </div>
      </nav>
    </BottomNavigationContext>
  )
}

type BottomNavigationListProps = React.ComponentProps<'div'>

/**
 * Horizontal row of `BottomNavigationItem` destinations inside
 * `BottomNavigation`, paired with the animated sliding active indicator.
 *
 * @example
 * <BottomNavigationList>
 *   <BottomNavigationItem isActive>…</BottomNavigationItem>
 * </BottomNavigationList>
 */
function BottomNavigationList({
  className,
  children,
  ...props
}: BottomNavigationListProps) {
  const { variant } = React.use(BottomNavigationContext)
  const listRef = React.useRef<HTMLDivElement>(null)
  const indicatorRef = React.useRef<HTMLSpanElement>(null)
  const readyRef = React.useRef(false)
  // The items change places without changing size, which no observer below reports.
  const direction = useDirection()

  React.useLayoutEffect(() => {
    const list = listRef.current
    const indicator = indicatorRef.current
    if (!list || !indicator) return

    let frame = 0
    const update = () => {
      const active = list.querySelector<HTMLElement>(
        '[data-slot="bottom-navigation-item"]:is([data-active], [aria-current="page"]):not([data-variant="action"])',
      )
      if (!active) {
        if (!indicator.hidden) indicator.hidden = true
        return
      }
      // Layout offsets, not getBoundingClientRect(): that one includes transforms,
      // and the surface is still scaled down by its entry animation when a
      // `mobileOnly` bar appears after a desktop → mobile resize.
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = active
      if (offsetWidth === 0 || offsetHeight === 0) {
        if (!indicator.hidden) indicator.hidden = true
        return
      }
      indicator.style.setProperty('--nav-indicator-x', `${offsetLeft}px`)
      indicator.style.setProperty('--nav-indicator-y', `${offsetTop}px`)
      indicator.style.setProperty('--nav-indicator-w', `${offsetWidth}px`)
      indicator.style.setProperty('--nav-indicator-h', `${offsetHeight}px`)
      if (indicator.hidden) indicator.hidden = false
      if (!readyRef.current) {
        readyRef.current = true
        frame = requestAnimationFrame(() => {
          indicator.dataset.ready = 'true'
        })
      }
    }

    update()

    const mutationObserver = new MutationObserver((records) => {
      if (records.every((record) => record.target === indicator)) return
      update()
    })
    mutationObserver.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        'data-active',
        'aria-current',
        'class',
        'hidden',
        'data-variant',
      ],
    })

    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(update)
      resizeObserver.observe(list)
      for (const child of list.children) {
        if (child !== indicator) resizeObserver.observe(child)
      }
    }

    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [direction])

  return (
    <div
      ref={listRef}
      data-slot="bottom-navigation-list"
      data-variant={variant}
      className={cn(
        'relative mx-auto flex w-full max-w-lg items-center justify-around gap-0.5',
        className,
      )}
      {...props}
    >
      <span
        ref={indicatorRef}
        data-slot="bottom-navigation-indicator"
        data-variant={variant}
        aria-hidden="true"
        hidden
      />
      {children}
    </div>
  )
}

type BottomNavigationItemProps = Omit<
  React.ComponentProps<'button'>,
  'color'
> & { render?: RenderProp } & VariantProps<
    typeof bottomNavigationItemVariants
  > & {
    /** Marks this destination as active and sets `aria-current="page"` unless overridden. */
    isActive?: boolean
  }

/**
 * One interactive destination (or center primary `action`) inside
 * `BottomNavigationList`. Renders a `<button>` by default; the
 * `render` prop composes it with router links (`render={<Link to="/orders" />}`).
 *
 * @example
 * <BottomNavigationItem isActive render={<Link to="/orders" />}>
 *   <BottomNavigationIcon><IconPackage /></BottomNavigationIcon>
 *   <BottomNavigationLabel>سفارش‌ها</BottomNavigationLabel>
 * </BottomNavigationItem>
 */
function BottomNavigationItem({
  render,
  isActive = false,
  variant = 'default',
  className,
  'aria-current': ariaCurrent,
  ...props
}: BottomNavigationItemProps) {
  const { labelVisibility } = React.use(BottomNavigationContext)

  return renderElement(
    'button',
    mergeProps(
      {
        'data-slot': 'bottom-navigation-item',
        'data-variant': variant,
        'data-active': isActive ? '' : undefined,
        'data-labelvisibility': labelVisibility,
        ...(render ? {} : { type: 'button' }),
        'aria-current':
          ariaCurrent ??
          (isActive && variant !== 'action' ? 'page' : undefined),
      },
      { className: cn(bottomNavigationItemVariants({ variant }), className) },
      props,
    ),
    render,
  )
}

type BottomNavigationIconProps = React.ComponentProps<'span'>

/**
 * Icon wrapper inside `BottomNavigationItem`. Applies the active spring lift
 * and anchors an optional `BottomNavigationBadge`.
 *
 * @example
 * <BottomNavigationIcon>
 *   <IconBell />
 *   <BottomNavigationBadge variant="dot" />
 * </BottomNavigationIcon>
 */
function BottomNavigationIcon({
  className,
  ...props
}: BottomNavigationIconProps) {
  return (
    <span
      data-slot="bottom-navigation-icon"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:size-[22px] [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}

type BottomNavigationLabelProps = React.ComponentProps<'span'>

/**
 * Text label inside `BottomNavigationItem`. Adapts automatically to the parent
 * `BottomNavigation`'s `labelVisibility` (`always`, `active`, or `hidden` as
 * screen-reader-only text).
 *
 * @example
 * <BottomNavigationLabel>سفارش‌ها</BottomNavigationLabel>
 */
function BottomNavigationLabel({
  className,
  ...props
}: BottomNavigationLabelProps) {
  const { labelVisibility } = React.use(BottomNavigationContext)

  return (
    <span
      data-slot="bottom-navigation-label"
      data-visibility={labelVisibility}
      className={cn(
        labelVisibility === 'hidden'
          ? 'sr-only'
          : 'max-w-full truncate text-[11px] leading-tight max-[374px]:tracking-tight font-medium group-data-active/bottom-nav-item:font-semibold group-aria-[current=page]/bottom-nav-item:font-semibold',
        className,
      )}
      {...props}
    />
  )
}

type BottomNavigationBadgeProps = React.ComponentProps<'span'> &
  VariantProps<typeof bottomNavigationBadgeVariants>

/**
 * Notification counter or dot placed inside `BottomNavigationIcon`. Pops in
 * smoothly with a spring transition.
 *
 * @example
 * <BottomNavigationBadge variant="destructive">۴</BottomNavigationBadge>
 */
function BottomNavigationBadge({
  variant = 'default',
  className,
  children,
  ...props
}: BottomNavigationBadgeProps) {
  const resolvedVariant =
    variant === 'default' && children === undefined ? 'dot' : variant

  return (
    <span
      data-slot="bottom-navigation-badge"
      data-variant={resolvedVariant}
      aria-hidden={resolvedVariant === 'dot' ? true : undefined}
      className={cn(
        bottomNavigationBadgeVariants({ variant: resolvedVariant }),
        className,
      )}
      {...props}
    >
      {resolvedVariant === 'dot' ? null : children}
    </span>
  )
}

export {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
  bottomNavigationBadgeVariants,
  bottomNavigationItemVariants,
  bottomNavigationVariants,
}
export type {
  BottomNavigationBadgeProps,
  BottomNavigationIconProps,
  BottomNavigationItemProps,
  BottomNavigationLabelProps,
  BottomNavigationListProps,
  BottomNavigationProps,
}
