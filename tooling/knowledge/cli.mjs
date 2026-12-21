#!/usr/bin/env node
// Writes a package's knowledge: `node tooling/knowledge/cli.mjs <ui|ravand> <outDir> [--json-only]`.
//   <outDir>/knowledge.json   the manifest + rendered docs (read by the MCP servers)
//   <outDir>/llms.txt         index, llms.txt format
//   <outDir>/llms-full.txt    every doc in one file
//   <outDir>/docs/**.md       one page per component / module / recipe
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildRavandManifest } from './ravand.mjs'
import { renderRavand, renderUi } from './render.mjs'
import { buildUiManifest } from './ui.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const [target, out] = process.argv.slice(2)
const jsonOnly = process.argv.includes('--json-only')

const builders = {
  ui: [buildUiManifest, renderUi],
  ravand: [buildRavandManifest, renderRavand],
}
if (!builders[target] || !out) {
  console.error('usage: cli.mjs <ui|ravand> <outDir> [--json-only]')
  process.exit(2)
}

const [build, render] = builders[target]
const manifest = build(root)
const outDir = resolve(out)
const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}
const rendered = render(manifest)
// The manifest plus the rendered pages, so the MCP servers serve the same text as the docs.
write(
  join(outDir, 'knowledge.json'),
  `${JSON.stringify({ ...manifest, docs: rendered.docs })}\n`,
)
if (!jsonOnly) {
  rmSync(join(outDir, 'docs'), { recursive: true, force: true })
  write(join(outDir, 'llms.txt'), rendered['llms.txt'])
  write(join(outDir, 'llms-full.txt'), rendered['llms-full.txt'])
  for (const [path, text] of Object.entries(rendered.docs))
    write(join(outDir, 'docs', path), text)
  console.log(
    `knowledge(${target}): ${Object.keys(rendered.docs).length} docs → ${out}`,
  )
} else {
  console.log(`knowledge(${target}): manifest → ${out}/knowledge.json`)
}
