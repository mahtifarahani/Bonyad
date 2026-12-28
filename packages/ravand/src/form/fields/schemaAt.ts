import * as z from 'zod'

/** The schema of a TanStack field path (`items[0].name`), through objects and arrays. */
export function schemaAt(root: z.ZodType, path: string): z.ZodType | undefined {
  let schema: z.ZodType | undefined = root
  for (const key of path.split(/[.[\]]+/).filter(Boolean)) {
    if (!schema) return undefined
    const inner = unwrap(schema)
    if (inner instanceof z.ZodObject) schema = inner.shape[key] as z.ZodType
    else if (inner instanceof z.ZodArray) schema = inner.element as z.ZodType
    else return undefined
  }
  return schema
}

/** Through `.optional()`, `.nullable()`, `.default()`, … and pipes, to the shape inside. */
function unwrap(schema: z.ZodType): z.ZodType {
  const def = schema.def as { innerType?: z.ZodType; in?: z.ZodType }
  const inner = def.innerType ?? def.in
  return inner ? unwrap(inner) : schema
}

/** A field's human label from `.meta({ label })` on the form's zod schema, if set. */
export function schemaLabel(schema: unknown, path: string): string | undefined {
  if (!(schema instanceof z.ZodType)) return undefined
  const field = schemaAt(schema, path)
  if (!field) return undefined
  const outer = (field.meta?.() as { label?: unknown } | undefined)?.label
  if (typeof outer === 'string' && outer.trim()) return outer.trim()
  const inner = (unwrap(field).meta?.() as { label?: unknown } | undefined)
    ?.label
  return typeof inner === 'string' && inner.trim() ? inner.trim() : undefined
}
