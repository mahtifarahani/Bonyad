import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeAll, describe, expect, it } from 'vitest'

import { createServer } from './server.js'

const client = new Client({ name: 'test', version: '0.0.0' })

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  await createServer().connect(serverSide)
  await client.connect(clientSide)
})

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args })
  return {
    text: (result.content as { text: string }[])[0].text,
    isError: Boolean(result.isError),
  }
}

describe('@bonyad/ui-mcp', () => {
  it('lists its read-only tools and instructions', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name).sort()).toEqual([
      'ui_doctor',
      'ui_find_component',
      'ui_get_component',
      'ui_list_components',
    ])
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true)
    expect(client.getInstructions()).toContain('ui_find_component')
  })

  it('lists components by kind', async () => {
    const all = await call('ui_list_components')
    expect(all.text).toContain('- button (shadcn)')
    expect(all.text).toContain('- date-picker (addition)')
    const additions = await call('ui_list_components', { kind: 'addition' })
    expect(additions.text).not.toContain('- button (shadcn)')
  })

  it('gets a component by name, PascalCase or export', async () => {
    expect((await call('ui_get_component', { name: 'button' })).text).toContain(
      "from '@bonyad/ui/button'",
    )
    expect(
      (await call('ui_get_component', { name: 'DatePicker' })).text,
    ).toContain('# Date Picker')
    expect(
      (await call('ui_get_component', { name: 'CardHeader' })).text,
    ).toContain('# Card')
    expect(
      (await call('ui_get_component', { name: 'persian' })).text,
    ).toContain('formatMoney')
    const missing = await call('ui_get_component', { name: 'datepickr' })
    expect(missing.isError).toBe(true)
  })

  it('finds components for a need', async () => {
    const found = await call('ui_find_component', {
      need: 'مبلغ سفارش به تومان',
    })
    expect(found.text.split('\n')[0]).toContain('money-input')
  })
})
