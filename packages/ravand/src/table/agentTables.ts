import type { DataTableQuery } from './components/DataTable/DataTable'
import type { useTableContext } from './tableContexts'

/** The table behind a `DataTable`, by its element, for `@bonyad/ravand/agent`; not public. */
export interface AgentTable {
  table: ReturnType<typeof useTableContext>
  query: DataTableQuery | undefined
}

const tables = new WeakMap<Element, AgentTable>()

export const agentTableOf = (element: Element) => tables.get(element)

/** For the list's element, on every render. */
export const agentTableRef =
  (table: AgentTable['table'], query: AgentTable['query']) =>
  (element: Element | null) => {
    if (element) tables.set(element, { table, query })
  }
