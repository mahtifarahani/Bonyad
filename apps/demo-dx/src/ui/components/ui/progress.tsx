"use client"

import * as React from "react"
import {
  ProgressIndicator as ProgressIndicatorPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  Progress as ProgressRoot,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressValue as ProgressValuePrimitive,
} from "@ui-sdk/react/progress"
import { cn } from "@/lib/dx-cn"

import { useLocale } from "@/components/bonyad/locale"

function Progress({
  className,
  children,
  value,
  locale,
  ...props
}: Omit<React.ComponentProps<typeof ProgressRoot>, "children"> & {
  children?: React.ReactNode
}) {
  // The value (and aria-valuetext) is formatted in the app's language.
  const { locale: appLocale } = useLocale()
  // A ProgressTrack among the children replaces the default one.
  const hasTrack = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === ProgressTrack
  )

  return (
    <ProgressRoot
      value={value}
      locale={locale ?? appLocale}
      data-slot="progress"
      className={cn(
"flex flex-wrap gap-x-2 gap-y-3",
 className)}
      {...props}
    >
      {children}
      {!hasTrack && (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressRoot>
  )
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) {
  return (
    <ProgressTrackPrimitive
      className={cn(
"relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-surface-border-3",

        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) {
  return (
    <ProgressIndicatorPrimitive
      className={cn(
"h-full bg-indicator transition-all",
 className)}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) {
  return (
    <ProgressLabelPrimitive
      className={cn(
"text-body-s font-strong text-foreground",
 className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      className={cn(
"ms-auto text-body-s font-strong text-foreground tabular-nums",

        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
