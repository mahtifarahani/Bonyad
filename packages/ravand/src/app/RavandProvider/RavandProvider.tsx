import type { ReactNode } from 'react'

import { DirectionProvider } from '@bonyad/ui/direction'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'

import { ModalProvider } from '../../dialog/modal/modal'
import { defaultErrors, type ErrorsAdapter, ErrorsContext } from '../errors'

export interface RavandProviderProps {
  /** The app's errors adapter. Defaults to the error's own message and no field errors. */
  errors?: ErrorsAdapter
  /**
   * The panel's reading direction (default `'rtl'`). `'ltr'` gives Base UI left-to-right
   * behaviour, English strings inside the ui components, and toasts on the bottom right.
   */
  dir?: 'rtl' | 'ltr'
  children: ReactNode
}

/**
 * Mounts what every Ravand panel needs once: the reading direction for Base UI (right to left by
 * default, `dir="ltr"` for an English panel), the tooltip
 * provider, the modal provider (`showModal`), sonner's `Toaster`, and the errors adapter.
 *
 * Render it inside the router (in the root route's component), so modals opened with
 * `showModal` can use `Link`, `useNavigate` and route hooks.
 *
 * @example
 * // routes/__root.tsx
 * export const Route = createRootRouteWithContext<RavandRouterContext>()({
 *   component: () => (
 *     <RavandProvider errors={errors}>
 *       <Outlet />
 *     </RavandProvider>
 *   ),
 * })
 *
 * @example
 * // An English, left-to-right panel (also set <html dir="ltr" lang="en">)
 * <RavandProvider dir="ltr" errors={errors}>
 *   <Outlet />
 * </RavandProvider>
 */
export function RavandProvider({
  errors = defaultErrors,
  dir = 'rtl',
  children,
}: RavandProviderProps) {
  return (
    <DirectionProvider direction={dir}>
      <TooltipProvider>
        <ErrorsContext value={errors}>
          <ModalProvider>
            {children}
            <Toaster
              dir={dir}
              position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
            />
          </ModalProvider>
        </ErrorsContext>
      </TooltipProvider>
    </DirectionProvider>
  )
}
