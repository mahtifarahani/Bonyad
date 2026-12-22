import { StrictMode } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'

import { applyLocaleSideEffects, getLocale } from '@/modules/Panel/i18n'
import { queryClient, router } from '@/router'
import '@/styles/index.css'

// Sync document direction, language and zod validation messages before first render.
applyLocaleSideEffects(getLocale())

async function start() {
  const { worker } = await import('@/mocks/browser')
  // msw 3 has no onUnhandledRequest option.
  await worker.start()

  const root = document.getElementById('root')
  if (!root) throw new Error('Root element #root not found')

  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
}

void start()
