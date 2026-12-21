"use client"

import {
  DirectionProvider as DirectionProviderPrimitive,
  useDirection,
  type DirectionProviderProps,
} from "@base-ui/react/direction-provider"

import { DirectionUiStrings } from "@/lib/ui-strings"

function DirectionProvider({
  direction = "ltr",
  children,
}: DirectionProviderProps) {
  return (
    <DirectionProviderPrimitive direction={direction}>
      <DirectionUiStrings direction={direction}>{children}</DirectionUiStrings>
    </DirectionProviderPrimitive>
  )
}

export { DirectionProvider, useDirection }
