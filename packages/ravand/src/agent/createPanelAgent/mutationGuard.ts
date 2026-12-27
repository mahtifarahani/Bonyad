import type { QueryClient } from '@tanstack/react-query'

import { markErrorHandled } from '../../app'

/**
 * No mutation starts from what an assistant did, whatever the app forgot to mark: a switch that saves
 * by itself, a button with a plain `onClick`. It knows the ones that start in the same task as the
 * press or the change; one that starts after a wait of its own needs `data-agent-confirm`.
 */
export function guardMutations(queryClient: QueryClient) {
  let acting = false
  let refused = false
  const { config } = queryClient.getMutationCache()
  const { onMutate } = config
  config.onMutate = async (...args) => {
    // The bridge reports a change right after the app has heard of it.
    await Promise.resolve()
    if (acting) {
      refused = true
      const error = new Error('An assistant cannot save. A person has to.')
      markErrorHandled(error)
      throw error
    }
    await onMutate?.(...args)
  }
  return {
    /** The assistant changes something in this task. */
    mark: () => {
      acting = true
      setTimeout(() => {
        acting = false
      })
    },
    /** Whether a mutation was refused since the last call. */
    takeRefused: () => {
      const was = refused
      refused = false
      return was
    },
  }
}
