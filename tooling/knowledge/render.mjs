// Markdown renderers for the manifests: llms.txt (index), llms-full.txt (everything) and docs/*.md.
const fence = (code, lang = 'tsx') => `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

// ---------------------------------------------------------------- ui

/** The import lines for a component: values and types apart (valid under `verbatimModuleSyntax`). */
export function uiImportLines(component) {
  const values =
    component.valueExports ??
    component.exports.filter((name) => !/Props$/.test(name))
  const types = component.typeExports ?? []
  return {
    value: values.length
      ? `import { ${values.join(', ')} } from '${component.importPath}'`
      : undefined,
    type: types.length
      ? `import type { ${types.join(', ')} } from '${component.importPath}'`
      : undefined,
  }
}

const examplesPath = (component) => `${component.name}.examples.md`
const hasExamplesDoc = (component) => Boolean(component.exampleNames?.length)

/**
 * A component's page, compact: what to import, its API (exports, variants, parts, props), Base UI
 * notes, the Ravand field that wraps it, and one short example. The shadcn examples in full are in
 * `<name>.examples.md`.
 */
export function uiComponentDoc(component) {
  const lines = [`# ${component.title}`, '']
  if (component.description) lines.push(component.description, '')
  const { value: valueImport, type: typeImport } = uiImportLines(component)
  if (valueImport) lines.push(`- Import: \`${valueImport}\``)
  if (typeImport) lines.push(`- Type import: \`${typeImport}\``)
  lines.push(
    `- Kind: ${component.kind === 'shadcn' ? 'raw shadcn/ui (base-vega, Base UI), generated: never edit it in the package' : 'Bonyad addition (Persian)'}`,
  )
  if (component.synonyms.length)
    lines.push(`- Also called: ${component.synonyms.join(', ')}`)
  if (component.ravandField)
    lines.push(
      `- In a Ravand form: \`${component.ravandField}\` inside \`form.AppField\` (\`@bonyad/ravand/form\`; see @bonyad/ravand's \`fields.md\`)`,
    )
  if (component.shadcnDocs)
    lines.push(
      `- shadcn docs: ${component.shadcnDocs} (swap \`@/components/ui/${component.name}\` for \`${component.importPath}\`)`,
    )
  if (component.story) lines.push(`- Storybook story: \`${component.story}\``)
  if (component.stories?.length)
    lines.push(
      `- Storybook stories: ${component.stories.map((id) => `\`${id}\``).join(', ')}`,
    )
  if (hasExamplesDoc(component)) {
    const names = component.exampleNames
    lines.push(
      `- All shadcn examples: \`${examplesPath(component)}\` (${names.length}: ${names.slice(0, 8).join(', ')}${names.length > 8 ? ', …' : ''})`,
    )
  }
  lines.push(
    '',
    '## Exports',
    '',
    component.exports.map((name) => `\`${name}\``).join(', '),
    '',
  )
  for (const config of component.variants) {
    const keys = Object.entries(config.variants)
    if (!keys.length) continue
    lines.push(`## Variants (\`${config.name}\`)`, '')
    for (const [key, options] of keys) {
      const fallback = config.defaults[key]
      lines.push(
        `- \`${key}\`: ${options.map((option) => `\`${option}\``).join(' | ')}${fallback ? ` (default \`${fallback}\`)` : ''}`,
      )
    }
    lines.push('')
  }
  if (component.dataSlots.length)
    lines.push(
      '## Parts (`data-slot`)',
      '',
      component.dataSlots.map((slot) => `\`${slot}\``).join(', '),
      '',
    )
  if (component.baseUiNotes?.length)
    lines.push(
      '## Base UI',
      '',
      ...component.baseUiNotes.map((note) => `- ${note}`),
      '',
    )
  if (component.props)
    lines.push('## Props', '', fence(component.props, 'ts'), '')
  if (component.additionalExports?.length) {
    lines.push('## Other exports', '')
    for (const entry of component.additionalExports) {
      lines.push(`### ${entry.name}`, '')
      if (entry.description) lines.push(entry.description, '')
      if (entry.signature) lines.push(fence(entry.signature, 'ts'), '')
    }
  }
  if (component.kind === 'addition') {
    for (const example of component.examples ?? [])
      lines.push(
        '## Example',
        '',
        fence(example.replace(/^```\w*\n?|```$/g, '')),
        '',
      )
  } else if (component.compactExample) {
    lines.push(
      '## Example',
      '',
      `From shadcn's examples, with Bonyad imports${hasExamplesDoc(component) ? ` (more in \`${examplesPath(component)}\`)` : ''}:`,
      '',
      fence(component.compactExample),
      '',
    )
  }
  return lines.join('\n').trimEnd() + '\n'
}

/** Every shadcn example of a component, one section each, without the Storybook wrappers. */
export function uiComponentExamplesDoc(component) {
  const lines = [
    `# ${component.title}: examples`,
    '',
    `shadcn's examples for \`${component.importPath}\`, with Bonyad imports. The Storybook wrappers (\`Example\`, \`ExampleWrapper\`) are gone: each section is a plain component.`,
    '',
  ]
  if (component.exampleImports?.length)
    lines.push('## Imports', '', fence(component.exampleImports.join('\n')), '')
  for (const [name, code] of Object.entries(component.exampleSections ?? {}))
    lines.push(`## ${name}`, '', fence(code), '')
  if (component.exampleHelpers?.length)
    lines.push(
      '## Shared data and helpers',
      '',
      fence(component.exampleHelpers.join('\n\n')),
      '',
    )
  return lines.join('\n').trimEnd() + '\n'
}

function persianDoc(manifest) {
  const lines = ['# Persian helpers (`@bonyad/ui/lib/persian`)', '']
  for (const fn of manifest.persian) {
    lines.push(`## ${fn.name}`, '')
    if (fn.description) lines.push(fn.description, '')
    if (fn.signature) lines.push(fence(fn.signature, 'ts'), '')
    for (const example of fn.examples) lines.push(fence(example, 'ts'), '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

function themeDoc(manifest) {
  const rows = Object.keys(manifest.theme.light).map(
    (token) =>
      `| \`--${token}\` | \`${manifest.theme.light[token]}\` | \`${manifest.theme.dark[token] ?? '—'}\` |`,
  )
  return [
    '# Theme',
    '',
    "HeroUI-inspired theme: `primary` is Bonyad's electric blue and `secondary` is a soft neutral surface, supporting both RTL and LTR. There are no status tokens: use Badge variants.",
    'Re-brand an app by overriding these variables after `@import "@bonyad/ui/styles.css";`.',
    '',
    '| Token | Light | Dark |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n')
}

export function renderUi(manifest) {
  const docs = {}
  for (const component of manifest.components) {
    docs[`${component.name}.md`] = uiComponentDoc(component)
    if (hasExamplesDoc(component))
      docs[examplesPath(component)] = uiComponentExamplesDoc(component)
  }
  docs['persian.md'] = persianDoc(manifest)
  docs['theme.md'] = themeDoc(manifest)

  const rules = manifest.rules.map((rule) => `- ${rule}`).join('\n')
  const byCategory = Map.groupBy(
    manifest.components,
    (component) => component.category,
  )
  const index = [
    `# ${manifest.package}`,
    '',
    `> Bonyad's bilingual (RTL & LTR) HeroUI-inspired shadcn/ui kit (Base UI, base-vega style, Tabler icons, YekanBakh) plus Persian additions. One import path per component.`,
    '',
    '## Rules',
    '',
    rules,
    '',
    ...[...byCategory].flatMap(([category, components]) => [
      `## ${category}`,
      '',
      ...components.map(
        (component) =>
          `- [${component.title}](docs/${component.name}.md): ${component.description.split('\n')[0]}${hasExamplesDoc(component) ? ` ([examples](docs/${examplesPath(component)}))` : ''}`,
      ),
      '',
    ]),
    '## Helpers',
    '',
    '- [Persian helpers](docs/persian.md): digits, money, Jalali dates.',
    '- [Theme](docs/theme.md): the tokens and how to re-brand.',
    '',
  ].join('\n')
  // The full shadcn examples stay in docs/*.examples.md; llms-full keeps the compact pages.
  const full = [
    index,
    ...manifest.components.map((component) => docs[`${component.name}.md`]),
    docs['persian.md'],
    docs['theme.md'],
  ].join('\n---\n\n')
  return { 'llms.txt': index, 'llms-full.txt': full, docs }
}

// ---------------------------------------------------------------- ravand

export function ravandExportDoc(entry) {
  const lines = [`### ${entry.name}`, '']
  if (entry.description) lines.push(entry.description, '')
  if (entry.signature) lines.push(fence(entry.signature, 'ts'), '')
  if (entry.usedInRecipes?.length)
    lines.push(
      `Used in recipes: ${entry.usedInRecipes.map((slug) => `[${slug}](recipes/${slug}.md)`).join(', ')}`,
      '',
    )
  for (const example of entry.examples)
    lines.push(fence(example.replace(/^```\w*\n?|```$/g, '')), '')
  return lines.join('\n')
}

export function ravandModuleDoc(module) {
  return (
    [
      `# ${module.importPath}`,
      '',
      module.summary,
      '',
      ...module.exports.map(ravandExportDoc),
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}

const fenceLang = (path) =>
  path.endsWith('.tsx') ? 'tsx' : path.endsWith('.css') ? 'css' : 'ts'

export function ravandRecipeDoc(recipe) {
  const dependencyLines = recipe.dependencies?.length
    ? [
        '## Other files used',
        '',
        ...recipe.dependencies.map((dep) =>
          dep.generated
            ? `- \`${dep.importPath}\` is generated by \`@tanstack/router-plugin/vite\` (created on dev/build)`
            : dep.note
              ? `- \`${dep.importPath}\`: ${dep.note}`
              : `- \`${dep.importPath}\` is in the [\`${dep.recipe}\`](${dep.recipe}.md) recipe`,
        ),
        '',
      ]
    : []
  return (
    [
      `# Recipe: ${recipe.title}`,
      '',
      recipe.summary,
      '',
      ...(recipe.points.length
        ? [...recipe.points.map((point) => `- ${point}`), '']
        : []),
      ...dependencyLines,
      ...recipe.files.flatMap((file) => [
        `## ${file.path}`,
        '',
        fence(file.code, fenceLang(file.path)),
        '',
      ]),
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}

/** Ravand's form fields: which `@bonyad/ui` input each `field.<Name>` renders, and its value. */
export function ravandFieldsDoc(fields) {
  const lines = [
    '# Form fields (`field.<Name>`)',
    '',
    'Inside `<form.AppField name="…">{(field) => …}</form.AppField>` (from `useAppForm`, `@bonyad/ravand/form`). Each field renders shadcn\'s Field markup (label, control, description, error) around the `@bonyad/ui` input it is named after. Every field also takes `label`, `description` and `required` (`FieldOptions`); props not listed go to the input.',
    '',
    '| Field | `@bonyad/ui` input | Value in the form | Extra props |',
    '| --- | --- | --- | --- |',
    ...fields.map(
      (field) =>
        `| \`field.${field.name}\` | ${field.uiImport ? `\`${field.uiImport}\`` : '—'} | \`${(field.valueType ?? 'unknown').replaceAll('|', '\\|')}\` | ${field.extraProps?.length ? field.extraProps.map((prop) => `\`${prop}\``).join(', ') : '—'} |`,
    ),
    '',
  ]
  for (const field of fields) {
    lines.push(`## field.${field.name}`, '')
    if (field.description) lines.push(field.description, '')
    if (field.example)
      lines.push(fence(field.example.replace(/^```\w*\n?|```$/g, '')), '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

/** The route `staticData` keys Ravand reads (menus, breadcrumbs, tabs, titles, permissions). */
export function ravandStaticDataDoc(staticData) {
  return [
    '# Route `staticData`',
    '',
    staticData.description,
    '',
    `Declared in \`${staticData.file}\`; set it on any route: \`createFileRoute('/(app)/orders/')({ staticData: { title: 'سفارش‌ها', icon: IconPackage, permission: 'orders.read', menu: { order: 1 } }, … })\`.`,
    '',
    fence(staticData.signature, 'ts'),
    '',
  ].join('\n')
}

export function renderRavand(manifest) {
  const docs = {}
  for (const module of manifest.modules)
    docs[`${module.name}.md`] = ravandModuleDoc(module)
  for (const recipe of manifest.recipes)
    docs[`recipes/${recipe.slug}.md`] = ravandRecipeDoc(recipe)
  if (manifest.fields?.length)
    docs['fields.md'] = ravandFieldsDoc(manifest.fields)
  if (manifest.staticData)
    docs['staticData.md'] = ravandStaticDataDoc(manifest.staticData)
  const index = [
    `# ${manifest.package}`,
    '',
    `> ${manifest.description}`,
    '',
    '## Rules',
    '',
    ...manifest.rules.map((rule) => `- ${rule}`),
    '',
    '## Modules',
    '',
    ...manifest.modules.map(
      (module) =>
        `- [${module.importPath}](docs/${module.name}.md): ${module.summary}`,
    ),
    '',
    '## Reference',
    '',
    ...(docs['fields.md']
      ? [
          '- [Form fields](docs/fields.md): every `field.<Name>`, the `@bonyad/ui` input it renders and the value it stores.',
        ]
      : []),
    ...(docs['staticData.md']
      ? [
          '- [Route staticData](docs/staticData.md): `title`, `icon`, `permission`, `menu`, `tab`.',
        ]
      : []),
    '',
    '## Recipes (real files from the demo panel)',
    '',
    ...manifest.recipes.map(
      (recipe) =>
        `- [${recipe.title}](docs/recipes/${recipe.slug}.md): ${recipe.summary}`,
    ),
    '',
  ].join('\n')
  const full = [index, ...Object.values(docs)].join('\n---\n\n')
  return { 'llms.txt': index, 'llms-full.txt': full, docs }
}
