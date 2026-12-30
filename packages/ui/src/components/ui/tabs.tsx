"use client"

import * as React from "react"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn, tv, type VariantProps } from "tailwind-variants"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = tv({
  base: "group/tabs-list inline-flex h-10 w-fit items-center justify-center-safe rounded-lg p-1 text-muted-foreground group-data-horizontal/tabs:max-w-full group-data-horizontal/tabs:scroll-p-16 group-data-horizontal/tabs:overflow-x-auto group-data-horizontal/tabs:[--scroll-fade-reveal:1rem] group-data-horizontal/tabs:[--scroll-fade-size:4rem] group-data-horizontal/tabs:supports-[animation-timeline:scroll()]:scroll-fade-x group-data-horizontal/tabs:[scrollbar-width:none] group-data-horizontal/tabs:[&::-webkit-scrollbar]:hidden group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
    variants: {
      variant: {
        default: "bg-muted ring-1 ring-border/60 ring-inset",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// UI SDK scrolls to a tab when it gets selected, not to the one selected at first. That one is centred
// before the first paint. Later, tabs that change width (a web font, a count that arrives) or come and
// go don't push the selected tab out of view, unless the person has scrolled away from it.
function showSelectedTab(indicator: HTMLElement | null) {
  const list = indicator?.parentElement
  if (!list || typeof ResizeObserver === "undefined") return
  const selected = () => list.querySelector('[role="tab"][aria-selected="true"]')
  const offset = (tab: Element) => {
    const { left, width } = tab.getBoundingClientRect()
    const box = list.getBoundingClientRect()
    const centre = left + width / 2 - (box.left + box.width / 2)
    return { centre, inView: Math.abs(centre) + width / 2 <= box.width / 2 + 1 }
  }
  // The first tab stays centred until the row scrolls for another reason.
  let centred = selected()
  let centredAt = list.scrollLeft
  let scrolledAwayFrom: Element | null = null

  const show = () => {
    const tab = selected()
    if (!tab || tab === scrolledAwayFrom) return
    if (list.scrollWidth <= list.clientWidth) return
    const { centre, inView } = offset(tab)
    if (inView && tab !== centred) return
    list.scrollLeft += centre
    centredAt = list.scrollLeft
  }
  const onScroll = () => {
    if (list.scrollLeft === centredAt) return
    const tab = selected()
    centred = null
    scrolledAwayFrom = tab && !offset(tab).inView ? tab : null
  }

  const sizes = new ResizeObserver(show)
  const watch = () => {
    sizes.disconnect()
    sizes.observe(list)
    for (const tab of list.querySelectorAll('[role="tab"]')) sizes.observe(tab)
  }
  const tabs = new MutationObserver(watch)
  watch()
  tabs.observe(list, { childList: true })
  list.addEventListener("scroll", onScroll)
  return () => {
    sizes.disconnect()
    tabs.disconnect()
    list.removeEventListener("scroll", onScroll)
  }
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: Omit<React.ComponentProps<typeof TabsPrimitive.TabsList>, "children"> & {
  children?: React.ReactNode
} &
  VariantProps<typeof tabsListVariants>) {
  const indicator = React.useRef<HTMLSpanElement>(null)
  // An effect, not a ref callback: UI SDK calls that again on a render, and the scroll is forgotten.
  React.useLayoutEffect(() => showSelectedTab(indicator.current), [])
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.TabsIndicator ref={indicator} />
    </TabsPrimitive.TabsList>
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  return (
    <TabsPrimitive.TabsTab
      className={cn(
        "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:text-foreground disabled:opacity-50 has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-disabled:pointer-events-none aria-disabled:text-foreground aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground dark:disabled:text-foreground dark:aria-disabled:text-foreground group-data-[variant=default]/tabs-list:data-selected:shadow-sm group-data-[variant=line]/tabs-list:data-selected:shadow-none max-md:group-data-vertical/tabs:min-h-10 max-md:group-data-horizontal/tabs:before:absolute max-md:group-data-horizontal/tabs:before:-inset-x-px max-md:group-data-horizontal/tabs:before:top-1/2 max-md:group-data-horizontal/tabs:before:h-10 max-md:group-data-horizontal/tabs:before:-translate-y-1/2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[selected]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[selected]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[selected]:bg-transparent",
        "data-[selected]:bg-card data-[selected]:text-foreground dark:data-[selected]:border-border dark:data-[selected]:bg-accent dark:data-[selected]:text-foreground",
        "after:absolute after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:-bottom-1 group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[selected]:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={cn("flex-1 text-sm outline-none data-ending-style:hidden", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }

/** The props of `Tabs`. */
export type TabsProps = React.ComponentProps<typeof Tabs>
