import './preview.css'

import { DirectionProvider } from '@bonyad/ui/direction'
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
      description: "Reading direction (and the ui components' language)",
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'rtl', title: 'RTL · fa' },
          { value: 'ltr', title: 'LTR · en' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { direction: 'rtl' },
  decorators: [
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
    // Every story renders the way a Bonyad app does: Persian, right to left by default; the
    // toolbar switches to English, left to right.
    (Story, context) => {
      const dir: Direction = context.globals.direction === 'ltr' ? 'ltr' : 'rtl'
      const lang = dir === 'rtl' ? 'fa' : 'en'
      // Portals (dialogs, sheets, popovers, selects, menus, toasts) render under <body>, so the
      // document itself carries the direction. Set before render, so the first paint is right.
      document.documentElement.dir = dir
      document.documentElement.lang = lang
      return (
        <DirectionProvider direction={dir}>
          <TooltipProvider>
            <div
              dir={dir}
              lang={lang}
              className="bg-background font-sans text-foreground"
            >
              <Story />
            </div>
          </TooltipProvider>
        </DirectionProvider>
      )
    },
  ],
}

export default preview
