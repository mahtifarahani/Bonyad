'use client'

import * as React from 'react'

/** The reading direction: right to left or left to right. */
export type Direction = 'ltr' | 'rtl'

const DirectionContext = React.createContext<Direction>('ltr')

/**
 * Tells the components below it the reading direction, apart from the language. Set the same value
 * on `<html dir>`: menus, tabs and popups read it from the page.
 *
 * @example
 * <html dir="rtl"> … <DirectionProvider direction="rtl"><App /></DirectionProvider>
 */
export function DirectionProvider({
  direction = 'ltr',
  children,
}: {
  direction?: Direction
  children?: React.ReactNode
}) {
  return <DirectionContext value={direction}>{children}</DirectionContext>
}

/**
 * The reading direction of the nearest `DirectionProvider`, `'ltr'` without one.
 *
 * @example
 * const isRtl = useDirection() === 'rtl'
 */
export function useDirection(): Direction {
  return React.use(DirectionContext)
}
