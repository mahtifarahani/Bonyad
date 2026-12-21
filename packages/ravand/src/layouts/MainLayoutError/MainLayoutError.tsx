import type { ErrorComponentProps } from '@tanstack/react-router'

import { ErrorPage } from '../../router'
import { MainLayout, type MainLayoutProps } from '../MainLayout/MainLayout'

export type MainLayoutErrorProps = ErrorComponentProps &
  Omit<MainLayoutProps, 'children'>

/**
 * The protected layout's `errorComponent`: `ErrorPage` inside the panel shell, so "access denied"
 * (thrown by `guard()` in the layout's `beforeLoad`) and other failures keep the sidebar.
 *
 * @example
 * export const Route = createFileRoute('/(app)')({
 *   beforeLoad: guard(),
 *   component: () => <MainLayout brand={<Logo />} />,
 *   errorComponent: (props) => <MainLayoutError {...props} brand={<Logo />} />,
 * })
 */
export function MainLayoutError({
  brand,
  toolbar,
  bottomNavigation,
  ...error
}: MainLayoutErrorProps) {
  return (
    <MainLayout
      brand={brand}
      toolbar={toolbar}
      bottomNavigation={bottomNavigation}
    >
      <ErrorPage {...error} />
    </MainLayout>
  )
}
