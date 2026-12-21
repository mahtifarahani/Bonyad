import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

import {
  formatIndex,
  indexSpec,
  loadSpec,
  lookup,
} from '../../server/inputs/swagger.ts'

const fixture = (name: string) =>
  fileURLToPath(new URL(`../fixtures/specs/${name}`, import.meta.url))
const openapi = () => loadSpec(fixture('openapi3.yaml'))

test('the index lists every operation and no schema bodies', async () => {
  const index = indexSpec(await openapi())
  expect(index.title).toBe('Voucher API')
  expect(index.ops).toHaveLength(4)
  expect(index.schemas).toEqual(['Voucher', 'Status'])
  const text = formatIndex(index)
  expect(text).toContain('## Vouchers')
  expect(text).toContain('## System')
  expect(text).toContain('## Audit')
  expect(text).toContain(
    'listVouchers GET /vouchers — List vouchers (tenantId, limit, status)',
  )
  expect(text).toContain('schemas: Voucher, Status')
  expect(text).not.toContain('discountAmount')
})

test('an operation without operationId is keyed by method and path once', async () => {
  const index = indexSpec(await openapi())
  expect(index.ops.find((op) => op.path === '/vouchers/{id}')).toMatchObject({
    key: 'GET /vouchers/{id}',
    method: 'GET',
    params: ['id'],
  })
  expect(
    formatIndex(index)
      .split('\n')
      .find((line) => line.startsWith('GET /vouchers/{id}')),
  ).toBe('GET /vouchers/{id} — Read one voucher (id)')
})

test('$ref parameters show their names', async () => {
  for (const name of ['openapi3.yaml', 'swagger2.json']) {
    const index = indexSpec(await loadSpec(fixture(name)))
    const params = index.ops.find((op) => op.key === 'listVouchers')!.params
    expect(params.slice(0, 2)).toEqual(['tenantId', 'limit'])
    expect(params.join(',')).not.toContain('$ref')
    expect(
      index.ops.find((op) => op.key === 'GET /vouchers/{id}')!.params,
    ).toEqual(['id'])
  }
})

test('swagger 2 and openapi 3 both index and look up', async () => {
  for (const name of ['openapi3.yaml', 'swagger2.json']) {
    const spec = await loadSpec(fixture(name))
    expect(indexSpec(spec).schemas).toEqual(['Voucher', 'Status'])
    expect(lookup(spec, { operation: 'listVouchers' })).toContain(
      'discountAmount',
    )
    expect(JSON.parse(lookup(spec, { schema: 'Status' }))).toEqual({
      type: 'string',
      enum: ['active', 'expired'],
    })
    expect(
      JSON.parse(lookup(spec, { operation: 'listVouchers' })).parameters,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'tenantId' }),
        expect.objectContaining({ name: 'limit' }),
      ]),
    )
  }
})

test('lookup resolves one level and survives a cycle', async () => {
  for (const [name, ref] of [
    ['openapi3.yaml', '#/components/schemas/Voucher'],
    ['swagger2.json', '#/definitions/Voucher'],
  ]) {
    const spec = await loadSpec(fixture(name))
    const schema = JSON.parse(lookup(spec, { schema: 'Voucher' }))
    expect(schema.properties.discountAmount).toEqual({ type: 'number' })
    expect(schema.properties.related.properties.discountAmount).toEqual({
      type: 'number',
    })
    expect(schema.properties.related.properties.related).toEqual({ $ref: ref })
    expect(JSON.stringify(spec)).toContain(ref)
  }
})

test('a tag lookup lists its operations', async () => {
  const spec = await openapi()
  const text = lookup(spec, { tag: 'Vouchers' })
  expect(text).toContain('listVouchers')
  expect(text).toContain('GET /vouchers/{id}')
  expect(text).toContain('listAudit')
  expect(text).not.toContain('health')
})

test('operation lookup accepts case, spaces and omitted braces', async () => {
  const spec = await openapi()
  for (const operation of [
    'get /vouchers/{id}',
    ' GET   /vouchers/ id ',
    'get/vouchers/id',
  ]) {
    expect(lookup(spec, { operation })).toContain('discountAmount')
  }
  expect(lookup(spec, { operation: ' LIST VOUCHERS ' })).toContain(
    'discountAmount',
  )
})

test('formatIndex omits whole tags and tells how to retrieve the omitted operations', () => {
  const index = {
    title: 'Large API',
    schemas: ['Voucher'],
    ops: ['First', 'Second', 'Third'].flatMap((tag) =>
      [0, 1].map((n) => ({
        key: `${tag}${n}`,
        operationId: `${tag}${n}`,
        method: 'GET',
        path: `/${tag}/${n}`,
        tag,
        summary: 'x'.repeat(90),
        params: [],
      })),
    ),
  }
  const text = formatIndex(index, 400)
  expect(text.length).toBeLessThanOrEqual(400)
  expect(text).toContain('First0 GET /First/0')
  expect(text).toContain('First1 GET /First/1')
  expect(text).not.toContain('Second0')
  expect(text).not.toContain('Third0')
  expect(text).toContain('4 operations')
  expect(text).toContain('Second')
  expect(text).toContain('Third')
  expect(text).toContain('api_spec { tag }')
  expect(text).toContain('schemas: Voucher')
  expect(text).not.toContain('x'.repeat(61))
})

test('lookup keeps the head of oversized results and reports the cut tail', () => {
  const spec = {
    components: { schemas: { Large: { description: 'a'.repeat(40_000) } } },
  }
  const raw = JSON.stringify({ description: 'a'.repeat(40_000) }, null, 2)
  expect(lookup(spec, { schema: 'Large' })).toBe(
    raw.slice(0, 32_000) + `\n[cut: ${raw.length - 32_000} more characters]`,
  )
})

test('unresolved and external refs remain refs and JSON pointer escapes are decoded', () => {
  const spec = {
    components: {
      schemas: {
        'a/b~c': { type: 'string' },
        Ref: {
          properties: {
            escaped: { $ref: '#/components/schemas/a~1b~0c' },
            missing: { $ref: '#/components/schemas/Missing' },
            external: { $ref: './does-not-exist.yaml#/External' },
          },
        },
      },
    },
  }
  const schema = JSON.parse(lookup(spec, { schema: 'Ref' }))
  expect(schema.properties.escaped).toEqual({ type: 'string' })
  expect(schema.properties.missing).toEqual({
    $ref: '#/components/schemas/Missing',
  })
  expect(schema.properties.external).toEqual({
    $ref: './does-not-exist.yaml#/External',
  })
})
