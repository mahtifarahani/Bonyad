import { RavandProvider } from '@bonyad/ravand/app'
import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { type ErrorComponentProps, Outlet } from '@tanstack/react-router'

import { useDemoRole } from '../../auth'
import { errors } from '../../errors'
import { useDemoLocale } from '../../i18n'
import { PanelBrand } from '../PanelBrand/PanelBrand'
import { PanelToolbar } from '../PanelToolbar/PanelToolbar'

/** Root route component: keeps Ravand's direction, strings and errors synced with the active locale. */
export function PanelRoot() {
  const { dir } = useDemoLocale()
  return (
    <RavandProvider dir={dir} errors={errors}>
      <Outlet />
    </RavandProvider>
  )
}

/** Protected layout component: subscribes to locale and role so menu labels and permissions update live. */
export function PanelLayout() {
  useDemoLocale()
  useDemoRole()
  return (
    <MainLayout
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  )
}

/** Protected layout error boundary rendered inside the shell with brand and toolbar intact. */
export function PanelLayoutError(props: ErrorComponentProps) {
  useDemoLocale()
  useDemoRole()
  return (
    <MainLayoutError
      {...props}
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  )
}
