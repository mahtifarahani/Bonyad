import { StrictMode } from 'react'

import { DirectionProvider } from '@bonyad/ui/direction'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'

import { router } from './router'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root not found')

createRoot(root).render(
  <StrictMode>
    {/* The hub is an English, left-to-right site; examples inside it set their own direction and locale. */}
    <DirectionProvider direction="ltr">
      <TooltipProvider>
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </DirectionProvider>
  </StrictMode>,
)
