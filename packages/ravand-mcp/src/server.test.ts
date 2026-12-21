import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeAll, describe, expect, it } from 'vitest'

import { createServer } from './server.js'

const demo = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../apps/demo',
)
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

describe('@bonyad/ravand-mcp', () => {
  it('lists its read-only tools and instructions', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name).sort()).toEqual([
      'ravand_check',
      'ravand_get_api',
      'ravand_get_recipe',
      'ravand_list_recipes',
      'ravand_scaffold',
    ])
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true)
    expect(client.getInstructions()).toContain('ravand_get_recipe')
  })

  it('serves recipes with their demo files', async () => {
    expect((await call('ravand_list_recipes')).text).toContain('offset-list')
    const recipe = await call('ravand_get_recipe', { slug: 'offset-list' })
    expect(recipe.text).toContain('src/modules/Orders/schemas.ts')
    expect(recipe.text).toContain('tableSearch(')
    expect((await call('ravand_get_recipe', { slug: 'nope' })).isError).toBe(
      true,
    )
  })

  it('answers API questions by export or module', async () => {
    const api = await call('ravand_get_api', { name: 'useTableSearch' })
    expect(api.text).toContain("from '@bonyad/ravand/table'")
    expect(api.text).toContain('export function useTableSearch')
    expect((await call('ravand_get_api', { name: 'dialog' })).text).toContain(
      '# @bonyad/ravand/dialog',
    )
    expect((await call('ravand_get_api', { name: 'zzz' })).isError).toBe(true)
  })

  it('scaffolds and checks', async () => {
    const files = await call('ravand_scaffold', {
      feature: 'Customers',
      kinds: ['list'],
    })
    expect(files.text).toContain('--- src/modules/Customers/ListPage.tsx')
    const result = await call('ravand_check', { appDir: demo })
    expect(result.text).toMatch(/0 problems/)
  })
})
