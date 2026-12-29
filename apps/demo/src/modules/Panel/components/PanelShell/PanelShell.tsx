import { enRavandStrings, RavandProvider } from '@bonyad/ravand/app'
import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { type ErrorComponentProps, Outlet } from '@tanstack/react-router'

import { useDemoRole } from '../../auth'
import { errors } from '../../errors'
import { useDemoLocale } from '../../i18n'
import { PanelBrand } from '../PanelBrand/PanelBrand'
import { PanelToolbar } from '../PanelToolbar/PanelToolbar'

// Amounts in this demo are stored in toman; in Persian that is the default unit, in English pass it.
const enTomanStrings = {
  formatMoney: (value: number, unit = 'Toman') =>
    enRavandStrings.formatMoney(value, unit),
}

/** Root route component: keeps Ravand's locale, direction, strings and errors synced with the active locale. */
export function PanelRoot() {
  const { locale, dir } = useDemoLocale()
  return (
    <RavandProvider
      locale={locale === 'fa' ? 'fa-IR' : 'en-US'}
      dir={dir}
      strings={locale === 'en' ? enTomanStrings : undefined}
      errors={errors}
      theme={{ defaultTheme: 'light' }}
    >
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
