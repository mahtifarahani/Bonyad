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
        line: "gap-1 bg-transparent group-data-horizontal/tabs:px-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// UI SDK scrolls to a tab when it gets selected, not to the one selected at first. The observer runs
// before the first paint, and again when a web font changes the width of the tabs.
function showSelectedTab(indicator: HTMLElement | null) {
  const list = indicator?.parentElement
  const tab = list?.querySelector('[role="tab"][aria-selected="true"]')
  if (!list || !tab || typeof ResizeObserver === "undefined") return
  const observer = new ResizeObserver(() => {
    if (tab.ariaSelected !== "true") return observer.disconnect()
    if (list.scrollWidth <= list.clientWidth) return
    const { left, width } = tab.getBoundingClientRect()
    const box = list.getBoundingClientRect()
    list.scrollLeft += left + width / 2 - (box.left + box.width / 2)
  })
  observer.observe(tab)
  return () => observer.disconnect()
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
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.TabsIndicator ref={showSelectedTab} />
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
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[selected]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[selected]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[selected]:bg-transparent group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:first:ps-0",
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
