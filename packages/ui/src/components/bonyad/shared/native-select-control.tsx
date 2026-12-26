'use client'

import { definePrimitive } from '@ui-sdk/core'
import { type PartProps, usePart, usePrimitive } from '@ui-sdk/react/primitive'
import * as React from 'react'

const selectOptions = (el: HTMLElement | null | undefined) =>
  el instanceof HTMLSelectElement
    ? [...el.options].filter((option) => !option.matches(':disabled'))
    : []

/** A native `<select>` as a UI SDK control: an agent reads its options and picks one like a user. */
const nativeSelect = definePrimitive({
  name: 'native-select',
  state: () => ({ value: '' }),
  // Only an agent reads it, so a new value renders nothing.
  live: ['value'],
  api: ({ element, store }) => {
    const read = () => {
      const el = element('root')
      if (el instanceof HTMLSelectElement) store.set({ value: el.value })
    }
    return {
      // The ones a user can pick.
      items: () =>
        selectOptions(element('root')).map(({ value, label }) => ({
          value,
          label,
        })),
      setValue: (value: string) => {
        const el = element('root')
        const option = selectOptions(el).find((one) => one.value === value)
        if (!(el instanceof HTMLSelectElement) || !option) return false
        if (el.matches(':disabled') || el.value === value) return false
        el.value = value
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
        read()
        return el.value === value
      },
      read,
    }
  },
  slots: (slot) => ({
    root: slot({
      on: { change: (_event, { api }) => api.read() },
      bind: (el, { api }) => {
        // A form reset puts the first value back after its event.
        const reset = () => setTimeout(api.read)
        el.ownerDocument.addEventListener('reset', reset)
        return () => el.ownerDocument.removeEventListener('reset', reset)
      },
    }),
  }),
  agent: {
    actions: ['setValue'],
    closed: true,
    items: (api) => api.items(),
  },
})

export function NativeSelectControl(props: PartProps<'select'>) {
  const handle = usePrimitive(nativeSelect, {})
  // The app may have changed `value` or the options.
  React.useLayoutEffect(() => handle.api.read())
  return usePart(handle, 'root', {}, props, 'select') as React.JSX.Element
}
