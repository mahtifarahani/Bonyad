'use client'

import {
  type Ref,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from 'react'

const noSubscription = () => () => {}

/**
 * The id of the `<label for={id}>` beside a control of several parts. The label focuses the part with
 * that id; its text is the name of the whole group, for `aria-labelledby`.
 */
export function useLabelId(root: HTMLElement | null, id: string | undefined) {
  const findLabel = () =>
    root && id
      ? [...(root.getRootNode() as ParentNode).querySelectorAll('label')].find(
          ({ htmlFor }) => htmlFor === id,
        )
      : undefined
  const labelId = useSyncExternalStore(
    noSubscription,
    () => {
      const label = findLabel()
      return label && (label.id || `${id}-label`)
    },
    () => undefined,
  )
  useLayoutEffect(() => {
    const label = findLabel()
    if (label) label.id ||= `${id}-label`
  })
  return labelId
}

/** The root element, for `useLabelId`, and the ref that reads it and still fills the caller's own. */
export function useRoot<T extends HTMLElement>(
  ref: Ref<T> | undefined,
): readonly [T | null, RefCallback<T>] {
  const [root, setRoot] = useState<T | null>(null)
  const rootRef = useCallback(
    (node: T | null) => {
      setRoot(node)
      if (typeof ref === 'function') return ref(node)
      // Filling the caller's ref is what a ref is for.
      // oxlint-disable-next-line react/immutability
      if (ref) ref.current = node
      return undefined
    },
    [ref],
  )
  return [root, rootRef]
}
