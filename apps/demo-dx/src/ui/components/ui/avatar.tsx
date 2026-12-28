"use client"

import * as React from "react"
import {
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
  Avatar as AvatarRoot,
} from "@ui-sdk/react/avatar"
import { cn } from "@/lib/dx-cn"

function Avatar({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof AvatarRoot> & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarRoot
      data-size={size}
      className={cn(
"group/avatar relative flex size-8 shrink-0 rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6",

        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarImagePrimitive>) {
  return (
    <AvatarImagePrimitive
      className={cn(
"aspect-square size-full rounded-full object-cover",

        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarFallbackPrimitive>) {
  return (
    <AvatarFallbackPrimitive
      className={cn(
"flex size-full items-center justify-center rounded-full bg-muted text-body-s font-regular text-muted-foreground group-data-[size=sm]/avatar:text-caption-m [&>svg]:size-4 group-data-[size=lg]/avatar:[&>svg]:size-4.5 group-data-[size=sm]/avatar:[&>svg]:size-3.5",

        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full ring-1 ring-background select-none group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2 group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        "bg-primary text-primary-foreground",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
"group/avatar-group flex -space-x-2",

        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
"relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-body-s font-regular text-muted-foreground ring-1 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-caption-m [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-4.5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3.5",

        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
