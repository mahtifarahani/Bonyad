import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { buildRavandManifest } from './ravand.mjs'
import { renderRavand, renderUi } from './render.mjs'
import { findDeclaration, parseJsdoc, tvConfigs } from './source.mjs'
import { buildUiManifest } from './ui.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ui = buildUiManifest(root)
const ravand = buildRavandManifest(root)

test('every ui component file is in the manifest, with a description', () => {
  const files = ['ui', 'bonyad'].flatMap((dir) =>
    readdirSync(join(root, 'packages/ui/src/components', dir)).filter(
      (file) => file.endsWith('.tsx') && !/\.(test|stories)\./.test(file),
    ),
  )
  assert.equal(ui.components.length, files.length)
  for (const component of ui.components) {
    assert.ok(component.description, `${component.name} has no description`)
    assert.ok(component.exports.length, `${component.name} has no exports`)
  }
})

test('every locked shadcn component is described in shadcn-components.json', () => {
  const lock = JSON.parse(
    readFileSync(join(root, 'packages/ui/shadcn.lock.json'), 'utf8'),
  )
  const described = JSON.parse(
    readFileSync(
      join(root, 'tooling/knowledge/shadcn-components.json'),
      'utf8',
    ),
  )
  for (const name of lock.components)
    assert.ok(described.components[name], `${name} missing`)
})

test('additions carry an example and a story', () => {
  for (const component of ui.components.filter((c) => c.kind === 'addition')) {
    assert.ok(component.examples.length, `${component.name} has no @example`)
    assert.ok(component.stories.length, `${component.name} has no story`)
  }
})

test('button variants come from its tv() config', () => {
  const button = ui.components.find((c) => c.name === 'button')
  const config = button.variants.find((v) => v.name === 'buttonVariants')
  assert.ok(config.variants.variant.includes('destructive'))
  assert.equal(config.defaults.size, 'default')
})

test('every ravand value export is documented, with a signature', () => {
  for (const module of ravand.modules) {
    for (const entry of module.exports) {
      assert.ok(
        entry.signature,
        `${module.name}.${entry.name} has no signature`,
      )
      if (entry.kind === 'function')
        assert.ok(
          entry.description,
          `${module.name}.${entry.name} has no TSDoc`,
        )
    }
  }
})

test('recipes carry their demo files', () => {
  assert.ok(ravand.recipes.length >= 7)
  for (const recipe of ravand.recipes)
    for (const file of recipe.files) assert.ok(file.code.length > 0)
})

test('llms.txt links every doc it renders', () => {
  for (const rendered of [renderUi(ui), renderRavand(ravand)]) {
    for (const path of Object.keys(rendered.docs)) {
      assert.ok(
        rendered['llms.txt'].includes(`docs/${path}`),
        `llms.txt misses docs/${path}`,
      )
    }
  }
})

test('source readers', () => {
  const text = `/** Adds.\n * @example\n * add(1, 2) // 3\n */\nexport function add(a: number, b: number): { sum: number } {\n  return { sum: a + b }\n}\n`
  const found = findDeclaration(text, 'add')
  assert.equal(found.jsdoc.description, 'Adds.')
  assert.deepEqual(found.jsdoc.examples, ['add(1, 2) // 3'])
  assert.equal(
    found.source,
    'export function add(a: number, b: number): { sum: number }',
  )
  assert.deepEqual(parseJsdoc(' * @deprecated use b\n').tags, {
    deprecated: 'use b',
  })
  const [config] = tvConfigs(
    `const v = tv({ base: 'x', variants: { size: { sm: 'a', 'icon-lg': 'b' } }, defaultVariants: { size: 'sm' } })`,
  )
  assert.deepEqual(config.variants, { size: ['sm', 'icon-lg'] })
  assert.deepEqual(config.defaults, { size: 'sm' })
})
