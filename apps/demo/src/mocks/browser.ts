import { setupWorker } from 'msw/browser'
import { HttpNetworkFrame } from 'msw/experimental'

import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

/** Starts the worker. Only a request to `/api/` without a handler warns, not a page or a file. */
export const startMocks = () =>
  worker.start({
    onUnhandledFrame: ({ frame, defaults }) => {
      const isApi =
        !(frame instanceof HttpNetworkFrame) ||
        new URL(frame.data.request.url).pathname.startsWith('/api/')
      if (isApi) defaults.warn()
    },
  })
