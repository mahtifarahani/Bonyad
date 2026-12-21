import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { guard } from '@bonyad/ravand/router'
import { createFileRoute } from '@tanstack/react-router'

const brand = <strong className="px-2 py-1 text-lg">روند</strong>

// The only guard: it signs users in and checks every page's `staticData.permission`.
// Its errors (e.g. «access denied») render inside the shell, with the menu.
export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: () => <MainLayout brand={brand} />,
  errorComponent: (props) => <MainLayoutError {...props} brand={brand} />,
})
