'use client'

import {
  Button as ButtonPrimitive,
  type ButtonProps,
} from '@ui-sdk/react/button'
import * as React from 'react'

import { UiStringsContext } from '@/lib/ui-strings'

/**
 * UI SDK's button, saying "Loading" in the app's language while a press is running. Apart from
 * `Button`, which stays callable from server components.
 */
export function ButtonBase(props: Omit<ButtonProps, 'color'>) {
  const { Loading } = React.use(UiStringsContext)
  return <ButtonPrimitive pendingAnnouncement={Loading} {...props} />
}
