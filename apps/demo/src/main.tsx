import { StrictMode } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import * as z from 'zod'

import { queryClient, router } from '@/router'
import '@/styles/index.css'

// Persian validation messages for every zod schema (zod 4's built-in locale).
z.config(z.locales.fa())

async function start() {
  const { worker } = await import('@/mocks/browser')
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
