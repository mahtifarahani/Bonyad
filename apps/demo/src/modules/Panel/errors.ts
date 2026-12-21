import type { ErrorsAdapter } from '@bonyad/ravand/app'

import { ApiError } from '@/modules/API/client'

import { getLocale } from './i18n'

/** The only place that knows the backend's error format. */
export const errors = {
  toMessage: (error) =>
    error instanceof Error
      ? error.message
      : getLocale() === 'en'
        ? 'Unknown error'
        : 'خطای ناشناخته',
  toFieldErrors: (error) => (error instanceof ApiError ? error.fields : null),
  toStatus: (error) => (error instanceof ApiError ? error.status : undefined),
} satisfies ErrorsAdapter
