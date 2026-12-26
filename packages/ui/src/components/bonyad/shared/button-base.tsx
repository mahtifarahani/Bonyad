'use client'

import {
  type ButtonActionDetails,
  Button as ButtonPrimitive,
  type ButtonProps,
} from '@ui-sdk/react/button'
import * as React from 'react'

import { UiStringsContext } from '@/lib/ui-strings'

type ButtonBaseProps = Omit<ButtonProps, 'color' | 'onClick'> & {
  // A method, so that a handler written for a native `<button>` fits too.
  onClick?(
    event: React.MouseEvent<HTMLElement>,
    details: ButtonActionDetails,
  ): unknown
}

/**
 * UI SDK's button, saying "Loading" in the app's language while a press is running. Apart from
 * `Button`, which stays callable from server components.
 */
export function ButtonBase(props: ButtonBaseProps) {
  const { Loading } = React.use(UiStringsContext)
  return <ButtonPrimitive pendingAnnouncement={Loading} {...props} />
}
