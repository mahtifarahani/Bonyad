import { createPanelAgent, type PanelAgent } from '@bonyad/ravand/agent'
import type { AnyRouter } from '@tanstack/react-router'

declare global {
  interface Window {
    /** What an assistant would hold. Only here to try it: a real panel keeps it to itself. */
    panelAgent?: PanelAgent
  }
}

/**
 * The demo has no model behind it, so its panel agent is on `window` for the end-to-end tests and for
 * trying it in the console: `localStorage['bonyad-demo-agent'] = 'on'`, reload, then
 * `await panelAgent.tools[0].run({})`.
 */
export function startPanelAgent(router: AnyRouter) {
  window.panelAgent ??= createPanelAgent({ router })
}
