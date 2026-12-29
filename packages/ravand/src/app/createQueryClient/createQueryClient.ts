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
  /**
   * Shown as a toast when the mutation succeeds. Static `string` only (not a function of the
   * response); for a toast that includes data from the response, omit `successMessage` and call
   * `toast.success(...)` in the component after `mutateAsync` / in `onSuccess` while keeping
   * `invalidates` here.
   */
  successMessage?: string
  /** Query keys invalidated (and awaited) when the mutation succeeds. */
  invalidates?: readonly QueryKey[]
  /**
   * `false` turns the automatic error toast off, for an error your own UI always shows; a string
   * replaces its text.
   */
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
 * - failures → one error toast, unless the error was already shown: Ravand's `Form` (which puts
 *   field errors on their fields) and `ConfirmButton` mark theirs with `markErrorHandled`, and you
 *   can too, in a `catch` around `mutateAsync` or in the `onError` of `mutate`. A field error that
 *   no form shows is toasted like any other. `meta.errorMessage: false` turns the toast off.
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
 *
 * // Response-dependent toast (`meta.successMessage` is static string only):
 * // 1. In modules/Orders/api.ts — keep `invalidates`, omit `successMessage`:
 * export const refundOrder = (id: string) =>
 *   mutationOptions({
 *     mutationFn: () => request<{ receipt: string }>(`/api/orders/${id}/refund`, { method: 'POST' }),
 *     meta: { invalidates: [ordersKeys.all] },
 *   })
 * // 2. In the component — toast with the returned data:
 * const refund = useMutation(refundOrder(order.id))
 * const { receipt } = await refund.mutateAsync()
 * toast.success(`بازپرداخت ثبت شد (${receipt})`)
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

  // The app's own cache handles its own errors. Not the cache's `onError`: that runs before the
  // mutation's callbacks. By this event they have all run, `mutate`'s `onError` included.
  if (!config.mutationCache)
    queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== 'updated' || event.action.type !== 'error') return
      const { error } = event.action
      const { meta } = event.mutation
      if (meta?.errorMessage === false) return
      // Wait one task: the code that awaited the mutation (a Ravand `Form`, a `ConfirmButton`,
      // the app's own catch) runs first and may show the error itself.
      setTimeout(() => {
        if (isErrorHandled(error)) return
        toast.error(meta?.errorMessage ?? errors.toMessage(error))
      }, 0)
    })
  return queryClient
}
