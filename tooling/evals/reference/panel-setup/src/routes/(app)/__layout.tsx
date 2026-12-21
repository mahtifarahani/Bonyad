import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { guard } from '@bonyad/ravand/router'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: () => <MainLayout brand="روند" />,
  errorComponent: (props) => <MainLayoutError {...props} brand="روند" />,
})
