import type { ReactNode } from 'react'

/** Puts `first` before a part's `children`, which may be a function of its state. */
export function withFirstChild<State>(
  first: ReactNode,
  children: ReactNode | ((state: State) => ReactNode),
) {
  if (typeof children !== 'function')
    return (
      <>
        {first}
        {children}
      </>
    )
  return (state: State) => (
    <>
      {first}
      {children(state)}
    </>
  )
}
