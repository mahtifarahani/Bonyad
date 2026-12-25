import { createQueryClient, RavandProvider } from '@bonyad/ravand/app'
import { QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion, MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'

import { SPRING, useInputModality } from '@/lib/motion'

import { DIR, INTL_LOCALE } from '@/lib/i18n'

import App from './app'

import './app.css'

const loadMotionFeatures = () =>
  import('./lib/motion-features').then((result) => result.default)
const queryClient = createQueryClient()
const THEME = { storageKey: 'sketch.theme' }

function Providers() {
  useInputModality()
  // RavandProvider, as in every Bonyad panel: the interface's locale and direction (lib/i18n.ts), the theme (next-themes, kept under
  // sketch.theme, which src/index.html reads before paint), tooltips, toasts, modals and the
  // keyboard (TanStack Hotkeys and the `?` shortcuts dialog).
  return (
    <QueryClientProvider client={queryClient}>
      <RavandProvider locale={INTL_LOCALE} dir={DIR} theme={THEME}>
        <MotionConfig reducedMotion="user" transition={SPRING.smooth}>
          <LazyMotion features={loadMotionFeatures} strict>
            <App />
          </LazyMotion>
        </MotionConfig>
      </RavandProvider>
    </QueryClientProvider>
  )
}

// React's dev build adds one performance.measure per component render and the browser keeps them all.
if (import.meta.env.DEV) setInterval(() => performance.clearMeasures(), 5000)

createRoot(document.getElementById('root')!).render(<Providers />)
