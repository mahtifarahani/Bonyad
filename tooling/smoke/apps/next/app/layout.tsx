import './globals.css'

import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import type { ReactNode } from 'react'

export const metadata = { title: 'next', icons: { icon: 'data:,' } }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <DirectionProvider direction="ltr">
          <LocaleProvider locale="en-US" currency="USD">
            {children}
          </LocaleProvider>
        </DirectionProvider>
      </body>
    </html>
  )
}
