"use client"

import * as React from "react"
import * as TabsPrimitive from "@ui-sdk/react/tabs"
import { cn, tv, type VariantProps } from "@/lib/dx-cn"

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

const tabsListVariants = tv({ base: "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-[31px] group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none", variants:{variant:{default:"bg-muted",line:"gap-1 bg-transparent"}},defaultVariants:{variant:"default"} })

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
"relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-body-s font-strong whitespace-nowrap text-muted-foreground transition-all outline-none group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:bg-background focus-visible:inset-ring focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus data-selected:bg-background data-selected:text-foreground data-selected:shadow-sm aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground data-selected:aria-disabled:bg-disabled has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",

"group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:shadow-none group-data-[variant=line]/tabs-list:focus-visible:bg-transparent",

"after:absolute after:bg-foreground after:opacity-0 aria-disabled:after:bg-disabled-border group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:-bottom-1 group-data-horizontal/tabs:after:h-px group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-px group-data-[variant=line]/tabs-list:data-selected:after:opacity-100",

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
      className={cn(
"flex-1 text-body-s outline-none",
 className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
