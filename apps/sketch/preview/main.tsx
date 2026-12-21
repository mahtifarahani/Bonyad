import './preview.css'

import { createRoot } from 'react-dom/client'
import * as z from 'zod'

import { DemoRoute } from './demo-route.tsx'
import { PreviewHost } from './host.tsx'

// Persian validation messages for every zod schema, as in apps/demo.
z.config(z.locales.fa())

// The preview serves /demo/<sessionId>/…; the demo's own router owns everything after the id.
const sessionId = /^\/demo\/([^/]+)/.exec(location.pathname)?.[1]

createRoot(document.getElementById('root')!).render(
  <PreviewHost>
    <DemoRoute sessionId={sessionId} />
  </PreviewHost>,
)
