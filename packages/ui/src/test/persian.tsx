import type { ReactNode } from 'react'
import { render } from '@testing-library/react'

import { LocaleProvider } from '@/components/bonyad/locale'
import { DirectionProvider } from '@/components/bonyad/direction'

/** A Persian, right-to-left app. */
export const Persian = ({ children }: { children?: ReactNode }) => (
  <DirectionProvider direction="rtl">
    <LocaleProvider locale="fa-IR">{children}</LocaleProvider>
  </DirectionProvider>
)

/** Testing Library's `render`, inside a Persian app. */
export const renderPersian = (node: ReactNode) =>
  render(node, { wrapper: Persian })
