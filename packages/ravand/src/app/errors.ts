'use client'

import { createContext, use, useMemo } from 'react'

/**
 * The only place that knows the backend's error format. Write it once per app and pass it to
 * `RavandProvider` and `createQueryClient`.
 *
 * @example
 * export const errors = {
 *   toMessage: (e) => (e instanceof ApiError ? e.message : 'خطایی رخ داد.'),
 *   toFieldErrors: (e) => (e instanceof ApiError ? e.fields : null),
 *   toStatus: (e) => (e instanceof ApiError ? e.status : undefined),
 * } satisfies ErrorsAdapter
 */
export interface ErrorsAdapter {
  /** A message for any failure: toasts, form alerts, list errors. */
  toMessage: (error: unknown) => string
  /**
   * Field errors keyed by field path (`{ 'items[0].qty': 'پیام' }`), or `null` when the error is
   * not about fields. A Ravand `Form` puts these on its fields.
   */
  toFieldErrors: (error: unknown) => Record<string, string> | null
  /** HTTP status, when known. `createQueryClient` never retries a 4xx. */
  toStatus?: (error: unknown) => number | undefined
}

/** Used when the app gives no adapter: the error's own message, no field errors. */
export const defaultErrors: ErrorsAdapter = {
  toMessage: (error) =>
    error instanceof Error && error.message
      ? error.message
      : 'خطایی رخ داد. دوباره تلاش کنید.',
  toFieldErrors: () => null,
}

/** React context carrying the active `ErrorsAdapter` provided by `RavandProvider`. */
export const ErrorsContext = createContext<ErrorsAdapter>(defaultErrors)

const handledErrors = new WeakSet<object>()

/**
 * Marks an error as already shown to the user, for example as a form alert or inside a confirm
 * modal, so `createQueryClient` does not toast it a second time. Ravand's `Form` and
 * `ConfirmButton` call it for you. Call it yourself when your own UI shows a failed mutation's
 * error.
 *
 * @example
 * try {
 *   await save.mutateAsync(input)
 * } catch (error) {
 *   markErrorHandled(error)
 *   setInlineError(errors.toMessage(error))
 * }
 *
 * @example
 * // With `mutate`, in its `onError`
 * print.mutate(label, {
 *   onError: (error) => {
 *     markErrorHandled(error)
 *     void showModal(PrinterHelpDialog)
 *   },
 * })
 */
export function markErrorHandled(error: unknown): void {
  if (typeof error === 'object' && error !== null) handledErrors.add(error)
}

/**
 * Whether `markErrorHandled` was called for this error.
 *
 * @example
 * if (!isErrorHandled(error)) toast.error(errors.toMessage(error))
 */
export function isErrorHandled(error: unknown): boolean {
  return typeof error === 'object' && error !== null && handledErrors.has(error)
}

/**
 * The app's errors adapter, from the nearest `RavandProvider` (or `defaultErrors`). Every function
 * is there: without the adapter's own `toStatus`, it returns `undefined`.
 *
 * @example
 * const errors = useErrors()
 * toast.error(errors.toMessage(error))
 * if (errors.toStatus(error) === 404) return <NotFoundPage />
 */
export function useErrors(): Required<ErrorsAdapter> {
  const errors = use(ErrorsContext)
  return useMemo(
    () => ({
      toMessage: (error) => errors.toMessage(error),
      toFieldErrors: (error) => errors.toFieldErrors(error),
      toStatus: (error) => errors.toStatus?.(error),
    }),
    [errors],
  )
}
