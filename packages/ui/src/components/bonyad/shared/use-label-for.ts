'use client'

import * as React from 'react'

/**
 * `<label for>` works only with native controls. For a control that is a `<div>` this does the same:
 * the label names it, and a press on the label focuses it. Returns its `aria-labelledby`.
 *
 * UI SDK's own `Label` does it too, but shadcn's `Label` is a plain `<label>`.
 */
export function useLabelFor(
  id: string | undefined,
  named: boolean,
): string | undefined {
  const subscribe = React.useCallback(() => {
    const labels = labelsOf(id)
    labels.forEach((label, index) => {
      label.id ||= labelId(id, index)
    })
    const focus = () => {
      const control = id ? document.getElementById(id) : null
      if (control && control.ariaDisabled !== 'true') control.focus()
    }
    labels.forEach((label) => label.addEventListener('click', focus))
    return () =>
      labels.forEach((label) => label.removeEventListener('click', focus))
  }, [id])

  // The labels are read from the page, which React does not know: React reads them again after it
  // commits, so a label that renders with the control is found.
  const labelledBy = React.useSyncExternalStore(
    subscribe,
    () =>
      labelsOf(id)
        .map((label, index) => label.id || labelId(id, index))
        .join(' '),
    () => '',
  )

  return named ? undefined : labelledBy || undefined
}

const labelId = (id: string | undefined, index: number) =>
  `${id}-label${index || ''}`

const labelsOf = (id: string | undefined) =>
  id
    ? [
        ...document.querySelectorAll<HTMLLabelElement>(
          `label[for="${CSS.escape(id)}"]`,
        ),
      ]
    : []
