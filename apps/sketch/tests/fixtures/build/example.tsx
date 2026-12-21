import { MiniPanel } from '../../preview/mini-panel'
import { routes } from './files/routes'

// The demo's entry: the Ravand panel frame with the demo's routes. Pages live in files/modules/.
export default function PreviewScreen() {
  return <MiniPanel routes={routes} start="/coupons" />
}
