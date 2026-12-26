import type { ReactNode } from 'react'

import type { UiTool, UiToolResult, UiViewState } from './ui-tool'
import { UiView } from './view/ui-view'

/** What a chat widget gives a tool it runs in the page. */
export type PageToolContext = {
  call: {
    arguments: Record<string, unknown>
    /** When the widget stops waiting, as an ISO time. */
    deadlineAt?: string
  }
  state: { view?: UiViewState }
  update: (patch: { view: UiViewState }) => void
  resolve: (outcome: { status: 'SUCCESS'; result: UiToolResult }) => void
}

export type PageTool = {
  name: string
  version: number
  run: (context: PageToolContext) => Promise<void>
  render: (context: Pick<PageToolContext, 'state'>) => ReactNode
}

/** Time for the answer to reach the server before the widget gives up. */
const ANSWER_MARGIN_MS = 5_000

/**
 * The tool in the shape chat widgets take when they run tools in the page: `run` gets the call, puts
 * the view in the message's state and resolves with the answer, `render` draws the message.
 *
 * @example
 * <ChatWidget tools={[pageTool(showUi)]} />
 */
export function pageTool(
  tool: UiTool,
  /** For the views: `dark` in a dark chat on a light page. */
  { className }: { className?: string } = {},
): PageTool {
  return {
    name: tool.name,
    version: tool.version,
    async run({ call, update, resolve }) {
      const deadline = Date.parse(call.deadlineAt ?? '')
      const result = await tool.run(call.arguments, {
        onChange: (view) => update({ view }),
        timeoutMs: Number.isNaN(deadline)
          ? undefined
          : deadline - Date.now() - ANSWER_MARGIN_MS,
      })
      resolve({ status: 'SUCCESS', result })
    },
    render: ({ state }) =>
      state.view ? (
        <UiView tool={tool} view={state.view} className={className} />
      ) : null,
  }
}
