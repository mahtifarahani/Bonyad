import {
  MutationCache,
  QueryClient,
  type QueryClientConfig,
  type QueryKey,
} from '@tanstack/react-query'
import { toast } from 'sonner'

import { defaultErrors, type ErrorsAdapter, isErrorHandled } from '../errors'

/**
 * The mutation `meta` keys Ravand reads. Add your own keys by augmenting this interface:
 * `declare module '@bonyad/ravand/app' { interface RavandMutationMeta { track?: string } }`.
 */
// Extends Record so TanStack Query accepts it as `mutationMeta` (it requires an index signature).
export interface RavandMutationMeta extends Record<string, unknown> {
  /** Shown as a toast when the mutation succeeds. */
  successMessage?: string
  /** Query keys invalidated (and awaited) when the mutation succeeds. */
  invalidates?: QueryKey[]
  /** `false` turns the automatic error toast off; a string replaces its text. */
  errorMessage?: string | false
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: RavandMutationMeta
  }
}

export interface CreateQueryClientOptions {
  /** The app's errors adapter (the same one given to `RavandProvider`). */
  errors?: ErrorsAdapter
  /** Plain TanStack Query config, merged over Ravand's defaults. */
  config?: QueryClientConfig
}

const MAX_RETRIES = 2

/**
 * A plain TanStack `QueryClient` with panel defaults:
 * - queries: no refetch on window focus; a 4xx is never retried, anything else at most twice;
 * - mutations: never retried;
 * - mutation `meta`: `successMessage` → sonner toast, `invalidates` → `invalidateQueries`;
 * - failures → one error toast, unless the error was already shown: validation errors
 *   (`errors.toFieldErrors` maps them) belong to the form that submitted them, and errors marked
 *   with `markErrorHandled` (Ravand's `Form` and `ConfirmButton` mark theirs) are not repeated.
 *
 * @example
 * export const queryClient = createQueryClient({ errors })
 *
 * // modules/Orders/api.ts
 * export const saveOrder = (id?: string) =>
 *   mutationOptions({
 *     mutationFn: (input: OrderInput) => (id ? updateOrder(id, input) : createOrder(input)),
 *     meta: { successMessage: 'سفارش ذخیره شد', invalidates: [ordersKeys.all] },
 *   })
 */
export function createQueryClient({
  errors = defaultErrors,
  config = {},
}: CreateQueryClientOptions = {}): QueryClient {
  const isClientError = (error: unknown) => {
    const status = errors.toStatus?.(error)
    return status !== undefined && status >= 400 && status < 500
  }

  const queryClient: QueryClient = new QueryClient({
    ...config,
    mutationCache:
      config.mutationCache ??
      new MutationCache({
        onSuccess: async (_data, _variables, _context, mutation) => {
          const meta = mutation.meta
          if (meta?.successMessage) toast.success(meta.successMessage)
          if (meta?.invalidates?.length) {
            await Promise.all(
              meta.invalidates.map((queryKey) =>
                queryClient.invalidateQueries({ queryKey }),
              ),
            )
          }
        },
        onError: (error, _variables, _context, mutation) => {
          const meta = mutation.meta
          if (meta?.errorMessage === false) return
          if (errors.toFieldErrors(error)) return
          // Wait one task: the code that awaited the mutation (a Ravand `Form`, a
          // `ConfirmButton`, the app's own catch) runs first and may show the error itself.
          setTimeout(() => {
            if (isErrorHandled(error)) return
            toast.error(meta?.errorMessage ?? errors.toMessage(error))
          }, 0)
        },
      }),
    defaultOptions: {
      ...config.defaultOptions,
      queries: {
        refetchOnWindowFocus: false,
        retry: (failureCount, error) =>
          !isClientError(error) && failureCount < MAX_RETRIES,
        ...config.defaultOptions?.queries,
      },
      mutations: { retry: false, ...config.defaultOptions?.mutations },
    },
  })
  return queryClient
}
