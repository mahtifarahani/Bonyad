"use client"

import * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn, tv, type VariantProps } from "tailwind-variants"

import { Separator } from "@/components/ui/separator"

// Whether the nearest ItemGroup is a list, so its items are its list items.
const ItemListContext = React.createContext(false)

function ItemGroup({
  className,
  role = "list",
  ...props
}: React.ComponentProps<"div">) {
  const group = (
    <div
      role={role}
      data-slot="item-group"
      className={cn(
        "group/item-group flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2 in-data-[slot=card-content]:has-[[data-slot=item][data-variant=default]]:gap-1",
        className
      )}
      {...props}
    />
  )
  return <ItemListContext value={role === "list"}>{group}</ItemListContext>
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      // A list owns only list items.
      decorative={React.use(ItemListContext)}
      data-slot="item-separator"
      orientation="horizontal"
      className={cn(
        "my-2 in-data-[slot=card-content]:my-0.5",
        className
      )}
      {...props}
    />
  )
}

const itemVariants = tv({
  base: "group/item flex w-full flex-wrap items-center rounded-md border text-sm transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-muted",
    variants: {
      variant: {
        default: "border-transparent in-data-[slot=card-content]:w-auto",
        outline: "border-border",
        muted: "border-transparent bg-muted/50",
      },
      size: {
        default: "gap-3.5 px-4 py-3.5",
        sm: "gap-2.5 px-3 py-2.5",
        xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0 in-data-[slot=menu-content]:p-0",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        size: "default",
        class: "in-data-[slot=card-content]:-mx-4 in-data-[slot=card-content]:py-2.5",
      },
      {
        variant: "default",
        size: "sm",
        class: "in-data-[slot=card-content]:-mx-3 in-data-[slot=card-content]:py-2",
      },
      {
        variant: "default",
        size: "xs",
        class: "in-data-[slot=card-content]:-mx-2.5 in-data-[slot=card-content]:py-1.5",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Item({
  className,
  variant = "default",
  size = "default",
  render,
  role,
  ...props
}: React.ComponentProps<"div"> & { render?: RenderProp } & VariantProps<
    typeof itemVariants
  >) {
  const listed = React.use(ItemListContext)
  // A link or a button keeps its own role, inside a list item.
  const isListItem =
    role === "listitem" ||
    (React.isValidElement(render) && render.type === "li")
  const wrapped = listed && !isListItem && Boolean(render || role)
  const item = renderElement(
    "div",
    mergeProps(
      {
        role: listed && !wrapped ? "listitem" : role,
        "data-slot": "item",
        "data-variant": variant,
        "data-size": size,
      },
      {
        className: cn(itemVariants({ variant, size, className })),
      },
      props
    ),
    render
  )
  if (!listed) return item
  return (
    <ItemListContext value={false}>
      {wrapped ? (
        <div role="listitem" className="grid w-full grid-cols-1">
          {item}
        </div>
      ) : (
        item
      )}
    </ItemListContext>
  )
}

const itemMediaVariants = tv({
  base: "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none",
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "line-clamp-1 flex w-fit items-center gap-2 text-sm leading-snug font-medium underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-start text-sm leading-normal font-normal text-muted-foreground group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}

/** The props of `Item`. */
export type ItemProps = React.ComponentProps<typeof Item>
