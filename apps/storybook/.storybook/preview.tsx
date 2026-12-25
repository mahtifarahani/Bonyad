import './preview.css'

import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { TooltipProvider } from '@bonyad/ui/tooltip'
import { withThemeByClassName } from '@storybook/addon-themes'
import type { Preview } from '@storybook/react-vite'

type Direction = 'rtl' | 'ltr'

const preview: Preview = {
  parameters: {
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
            <TooltipProvider>
              <div
                dir={dir}
                lang={locale}
                className="bg-background font-sans text-foreground"
              >
                <Story />
              </div>
            </TooltipProvider>
          </LocaleProvider>
        </DirectionProvider>
      )
    },
  ],
}

export default preview
