import SwaggerParser from '@apidevtools/swagger-parser'

import { cutHead } from './text.ts'

interface SpecOp {
  key: string
  operationId?: string
  method: string
  path: string
  tag: string
  summary: string
  params: string[]
}

interface SpecIndex {
  title: string
  ops: SpecOp[]
  schemas: string[]
}

const methods = new Set([
  'get',
  'put',
  'post',
  'delete',
  'options',
  'head',
  'patch',
  'trace',
])
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
const text = (value: unknown): string =>
  typeof value === 'string' ? value : ''
const normalize = (key: string): string =>
  key.toLowerCase().replace(/[\s{}]/g, '')
const schemas = (spec: Record<string, unknown>): Record<string, unknown> => ({
  ...record(spec.definitions),
  ...record(record(spec.components).schemas),
})

function resolveRef(
  spec: Record<string, unknown>,
  value: unknown,
  missing = value,
): unknown {
  const ref = record(value).$ref
  if (typeof ref !== 'string' || !ref.startsWith('#/')) return value
  let target: unknown = spec
  for (const part of ref.slice(2).split('/')) {
    const key = part.replace(/~1/g, '/').replace(/~0/g, '~')
    if (!Object.hasOwn(record(target), key)) return missing
    target = record(target)[key]
  }
  return target
}

export function schemaFields(spec: Record<string, unknown>): string[] {
  const fields = new Set<string>()
  for (const value of Object.values(schemas(spec))) {
    const schema = record(resolveRef(spec, value, null))
    for (const field of Object.keys(record(schema.properties)))
      fields.add(field)
  }
  return [...fields]
}

function parameters(
  pathItem: Record<string, unknown>,
  op: Record<string, unknown>,
): unknown[] {
  return [
    ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
    ...(Array.isArray(op.parameters) ? op.parameters : []),
  ]
}

// Expand each reference once; refs inside its replacement stay literal, including cycles.
function expandOnce(spec: Record<string, unknown>, value: unknown): unknown {
  const resolved = resolveRef(spec, value)
  if (resolved !== value) return resolved
  if (Array.isArray(value)) return value.map((item) => expandOnce(spec, item))
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, expandOnce(spec, item)]),
    )
  }
  return value
}

export async function loadSpec(file: string): Promise<Record<string, unknown>> {
  return (await SwaggerParser.parse(file)) as unknown as Record<string, unknown>
}

export function indexSpec(spec: Record<string, unknown>): SpecIndex {
  const ops: SpecOp[] = []
  for (const [path, value] of Object.entries(record(spec.paths))) {
    const pathItem = record(value)
    for (const [method, value] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue
      const op = record(value)
      const operationId =
        typeof op.operationId === 'string' ? op.operationId : undefined
      ops.push({
        key: operationId ?? `${method.toUpperCase()} ${path}`,
        ...(operationId === undefined ? {} : { operationId }),
        method: method.toUpperCase(),
        path,
        tag: Array.isArray(op.tags) ? text(op.tags[0]) || 'default' : 'default',
        summary: text(op.summary),
        params: [
          ...new Set(
            parameters(pathItem, op)
              .map((param) => text(record(resolveRef(spec, param)).name))
              .filter(Boolean),
          ),
        ],
      })
    }
  }
  return {
    title: text(record(spec.info).title),
    ops,
    schemas: Object.keys(schemas(spec)),
  }
}

export function formatIndex(index: SpecIndex, maxChars = 24_000): string {
  const tags = new Map<string, SpecOp[]>()
  for (const op of index.ops) {
    if (!tags.has(op.tag)) tags.set(op.tag, [])
    tags.get(op.tag)!.push(op)
  }
  const groups = [...tags].map(([tag, ops]) => ({
    tag,
    count: ops.length,
    block:
      `## ${tag}\n` +
      ops
        .map(
          (op) =>
            `${op.key}${op.operationId === undefined ? '' : ` ${op.method} ${op.path}`}` +
            ` — ${op.summary.replace(/\s+/g, ' ').slice(0, 60)}` +
            (op.params.length ? ` (${op.params.join(', ')})` : ''),
        )
        .join('\n'),
  }))
  let count = groups.length
  let result: string
  do {
    const omitted = groups.slice(count)
    result = [
      `# ${index.title}`,
      ...groups.slice(0, count).map((group) => group.block),
      `schemas: ${index.schemas.join(', ')}`,
      ...(omitted.length
        ? [
            `${omitted.reduce((sum, group) => sum + group.count, 0)} operations omitted in tags ` +
              `${omitted.map((group) => `${group.tag} (${group.count})`).join(', ')}; api_spec { tag } lists them.`,
          ]
        : []),
    ].join('\n')
    count--
  } while (result.length > maxChars && count >= 0)
  // shortcut: tiny caps clip metadata too; reserve a larger budget if caps become user-configurable.
  return result.slice(0, Math.max(0, maxChars))
}

export function lookup(
  spec: Record<string, unknown>,
  q: { operation: string } | { schema: string } | { tag: string },
): string {
  let result: string
  if ('schema' in q) {
    const definitions = schemas(spec)
    result = Object.hasOwn(definitions, q.schema)
      ? JSON.stringify(expandOnce(spec, definitions[q.schema]), null, 2)
      : `Schema not found: ${q.schema}`
  } else {
    const index = indexSpec(spec)
    if ('tag' in q) {
      const ops = index.ops.filter((op) => {
        const tags = record(
          record(record(spec.paths)[op.path])[op.method.toLowerCase()],
        ).tags
        return (
          normalize(op.tag) === normalize(q.tag) ||
          (Array.isArray(tags) &&
            tags.some((tag) => normalize(text(tag)) === normalize(q.tag)))
        )
      })
      result = ops.length
        ? formatIndex({ ...index, ops, schemas: [] }, Infinity)
        : `Tag not found: ${q.tag}`
    } else {
      const wanted = normalize(q.operation)
      const found = index.ops.find(
        (op) =>
          normalize(op.key) === wanted ||
          normalize(`${op.method} ${op.path}`) === wanted,
      )
      if (found) {
        const pathItem = record(record(spec.paths)[found.path])
        const op = record(pathItem[found.method.toLowerCase()])
        result = JSON.stringify(
          expandOnce(spec, {
            method: found.method,
            path: found.path,
            ...op,
            parameters: parameters(pathItem, op),
          }),
          null,
          2,
        )
      } else result = `Operation not found: ${q.operation}`
    }
  }
  return cutHead(result, 32_000)
}
