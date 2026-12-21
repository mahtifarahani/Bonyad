import type { MutationOptions, QueryClient } from '@tanstack/react-query'

import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { type ErrorsAdapter, markErrorHandled } from '../errors'
import { createQueryClient } from './createQueryClient'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn<(message: string) => void>(),
    error: vi.fn<(message: string) => void>(),
  },
}))

class ApiError extends Error {
  status: number
  fields: Record<string, string> | null

  constructor(
    message: string,
    status: number,
    fields: Record<string, string> | null = null,
  ) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

const errors: ErrorsAdapter = {
  toMessage: (e) => (e instanceof Error ? e.message : 'خطا'),
  toFieldErrors: (e) => (e instanceof ApiError ? e.fields : null),
  toStatus: (e) => (e instanceof ApiError ? e.status : undefined),
}

/** Runs one mutation through the client's MutationCache, the same path `useMutation` takes. */
const run = (
  client: QueryClient,
  options: MutationOptions<unknown, Error, void>,
) =>
  client
    .getMutationCache()
    .build(client, options)
    .execute(undefined)
    .catch(() => undefined)

/** The error toast waits one task, so the awaiting code can mark the error handled first. */
const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0))

afterEach(() => vi.clearAllMocks())

describe('createQueryClient', () => {
  it('toasts meta.successMessage and invalidates meta.invalidates', async () => {
    const client = createQueryClient({ errors })
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    await run(client, {
      mutationFn: async () => 'ok',
      meta: { successMessage: 'ذخیره شد', invalidates: [['orders']] },
    })
    expect(toast.success).toHaveBeenCalledWith('ذخیره شد')
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['orders'] })
  })

  it('toasts a failure with the adapter message', async () => {
    const client = createQueryClient({ errors })
    await run(client, {
      mutationFn: async () => {
        throw new ApiError('سرور در دسترس نیست', 500)
      },
    })
    await nextTask()
    expect(toast.error).toHaveBeenCalledWith('سرور در دسترس نیست')
  })

  it('does not repeat an error the caller already showed', async () => {
    const client = createQueryClient({ errors })
    await client
      .getMutationCache()
      .build(client, {
        mutationFn: async () => {
          throw new ApiError('سرور در دسترس نیست', 500)
        },
      })
      .execute(undefined)
      .catch((error: unknown) => markErrorHandled(error))
    await nextTask()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('leaves validation errors to the form', async () => {
    const client = createQueryClient({ errors })
    await run(client, {
      mutationFn: async () => {
        throw new ApiError('invalid', 422, { code: 'تکراری است' })
      },
    })
    await nextTask()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('never retries a 4xx query, retries others twice', () => {
    const client = createQueryClient({ errors })
    const retry = client.getDefaultOptions().queries?.retry as (
      count: number,
      error: unknown,
    ) => boolean
    expect(retry(0, new ApiError('not found', 404))).toBe(false)
    expect(retry(0, new ApiError('down', 503))).toBe(true)
    expect(retry(2, new ApiError('down', 503))).toBe(false)
  })
})
