import { StrictMode } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'

import { MocksUnavailable } from '@/modules/Panel/components/MocksUnavailable'
import { applyLocaleSideEffects, getLocale } from '@/modules/Panel/i18n'
import { queryClient, router } from '@/router'
import '@/styles/index.css'

// Sync document direction, language and zod validation messages before first render.
applyLocaleSideEffects(getLocale())

/** The demo's API is a service worker. Some private windows and in-app browsers don't allow one. */
async function startApi() {
  try {
    const { startMocks } = await import('@/mocks/browser')
    await startMocks()
    return true
  } catch (error) {
    console.error(error)
    return false
  }
}

async function start() {
  const root = document.getElementById('root')
  if (!root) throw new Error('Root element #root not found')

  const ready = await startApi()
  createRoot(root).render(
    <StrictMode>
      {ready ? (
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      ) : (
        <MocksUnavailable />
      )}
    </StrictMode>,
  )
}

void start()
