import './preview.css'

import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { withThemeByClassName } from '@storybook/addon-themes'
import type { Preview } from '@storybook/react-vite'
import type { Viewport } from 'storybook/viewport'

type Direction = 'rtl' | 'ltr'

// The widths sit on both sides of the Tailwind breakpoints the components use (md 768px, lg 1024px).
const VIEWPORTS = {
  phone: {
    name: 'Phone · 390',
    styles: { width: '390px', height: '844px' },
    type: 'mobile',
  },
  phoneLarge: {
    name: 'Large phone · 430',
    styles: { width: '430px', height: '932px' },
    type: 'mobile',
  },
  tablet: {
    name: 'Tablet · 820',
    styles: { width: '820px', height: '1180px' },
    type: 'tablet',
  },
  tabletLandscape: {
    name: 'Tablet landscape · 1180',
    styles: { width: '1180px', height: '820px' },
    type: 'tablet',
  },
  laptop: {
    name: 'Laptop · 1280',
    styles: { width: '1280px', height: '800px' },
    type: 'desktop',
  },
  desktop: {
    name: 'Desktop · 1440',
    styles: { width: '1440px', height: '900px' },
    type: 'desktop',
  },
} satisfies Record<string, Viewport>

const preview: Preview = {
  parameters: {
    viewport: { options: VIEWPORTS },
    // Most stories show fixed examples, where a control would do nothing. A story whose args change what it
    // renders turns the panel on. Saving is off: it rewrites the story files, and some are generated.
    controls: { disable: true, disableSaveFromUI: true },
    // Fail the a11y panel on any violation, not just warn.
    a11y: { test: 'error' },
    options: { storySort: { order: ['Docs', 'UI', 'Bonyad'] } },
  },
  globalTypes: {
    direction: {
      description: 'Reading direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'rtl', title: 'RTL' },
          { value: 'ltr', title: 'LTR' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: "Components' language, digits, calendar and currency",
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: [
          { value: 'fa-IR', title: 'fa-IR · فارسی' },
          { value: 'en-US', title: 'en-US · English' },
          { value: 'de-DE', title: 'de-DE · Deutsch' },
          { value: 'ar-EG', title: 'ar-EG · العربية' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { direction: 'rtl', locale: 'fa-IR' },
  decorators: [
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
    // Every story renders with separate direction and locale providers; defaults are rtl + fa-IR.
    (Story, context) => {
      const dir: Direction = context.globals.direction === 'ltr' ? 'ltr' : 'rtl'
      const locale =
        typeof context.globals.locale === 'string' && context.globals.locale
          ? context.globals.locale
          : 'fa-IR'
      // Portals (dialogs, sheets, popovers, selects, menus, toasts) render under <body>, so the
      // document itself carries direction and language. Set before render, so the first paint is right.
      document.documentElement.dir = dir
      document.documentElement.lang = locale
      return (
        <DirectionProvider direction={dir}>
          <LocaleProvider locale={locale}>
            <div
              dir={dir}
              lang={locale}
              className="bg-background font-sans text-foreground"
            >
              <Story />
            </div>
          </LocaleProvider>
        </DirectionProvider>
      )
    },
  ],
}

export default preview
