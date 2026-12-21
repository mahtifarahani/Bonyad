#!/usr/bin/env node
// `ravand`: the same scaffold and check the MCP server runs, for people.
//
//   ravand add <list|form|dialog|tabs>... <Feature> [--title «…»] [--item-title «…»] [--layout <id>] [--client <import>] [--locale fa|en] [--routing file|code] [--dir src] [--dry-run] [--force]
//   ravand check [dir] [--json]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { check, formatCheck, resolveSrc } from './core/check.js'
import { SCAFFOLD_KINDS, scaffold, type ScaffoldKind } from './core/scaffold.js'

const USAGE = `Usage:
  ravand add <${SCAFFOLD_KINDS.join('|')}>... <Feature> [--title <t>] [--item-title <t>] [--layout <id>] [--client <import>] [--locale fa|en] [--routing file|code] [--dir src] [--dry-run] [--force]
  ravand check [dir] [--json]`

function flags(args: string[]) {
  const positional: string[] = []
  const named: Record<string, string | true> = {}
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      const next = args[i + 1]
      if (
        [
          'title',
          'item-title',
          'dir',
          'layout',
          'client',
          'locale',
          'routing',
        ].includes(key) &&
        next !== undefined &&
        !next.startsWith('--')
      ) {
        named[key] = next
        i++
      } else named[key] = true
    } else positional.push(arg)
  }
  return { positional, named }
}

function add(args: string[]): number {
  const { positional, named } = flags(args)
  const feature = positional.pop()
  const kinds = positional as ScaffoldKind[]
  if (!feature || !kinds.length) {
    console.error(USAGE)
    return 2
  }
  const { locale, routing } = named
  if (locale !== undefined && locale !== 'fa' && locale !== 'en') {
    console.error('--locale expects fa or en')
    return 2
  }
  if (routing !== undefined && routing !== 'file' && routing !== 'code') {
    console.error('--routing expects file or code')
    return 2
  }
  const srcDir = resolve(typeof named.dir === 'string' ? named.dir : 'src')
  const result = scaffold({
    feature,
    kinds,
    locale,
    routing,
    title: typeof named.title === 'string' ? named.title : undefined,
    itemTitle:
      typeof named['item-title'] === 'string' ? named['item-title'] : undefined,
    layout: typeof named.layout === 'string' ? named.layout : undefined,
    client: typeof named.client === 'string' ? named.client : undefined,
  })
  const existing = result.files.filter((file) =>
    existsSync(join(srcDir, file.path)),
  )
  if (existing.length && !named.force && !named['dry-run']) {
    console.error(
      `These files exist (merge by hand, or pass --force to overwrite):\n${existing.map((f) => `  src/${f.path}`).join('\n')}`,
    )
    return 1
  }
  for (const file of result.files) {
    if (named['dry-run']) {
      console.log(`--- src/${file.path}\n${file.code}`)
      continue
    }
    const target = join(srcDir, file.path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, file.code)
    console.log(`wrote src/${file.path}`)
  }
  console.log(
    `\nNext:\n${result.notes.map((note) => `  - ${note}`).join('\n')}`,
  )
  return 0
}

function runCheck(args: string[]): number {
  const { positional, named } = flags(args)
  const result = check(resolveSrc(resolve(positional[0] ?? '.')))
  console.log(
    named.json ? JSON.stringify(result, null, 2) : formatCheck(result),
  )
  return result.problems.length ? 1 : 0
}

const [command, ...rest] = process.argv.slice(2)
const code =
  command === 'add'
    ? add(rest)
    : command === 'check'
      ? runCheck(rest)
      : (console.error(USAGE), 2)
process.exit(code)
