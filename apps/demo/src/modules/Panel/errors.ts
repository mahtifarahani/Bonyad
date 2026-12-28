import type { ErrorsAdapter } from '@bonyad/ravand/app'

import { ApiError } from '@/modules/API/client'

import { getLocale } from './i18n'

/** The only place that knows the backend's error format. */
export const errors = {
  // Only an ApiError's message reaches the user: any other (a lost connection) is the browser's, in
  // English. For your own text throw new ApiError(text, 422, null).
  toMessage: (error) =>
    error instanceof ApiError
      ? error.message
      : getLocale() === 'en'
        ? 'Something went wrong. Try again.'
        : 'خطایی رخ داد. دوباره تلاش کنید.',
  toFieldErrors: (error) => (error instanceof ApiError ? error.fields : null),
  toStatus: (error) => (error instanceof ApiError ? error.status : undefined),
} satisfies ErrorsAdapter
