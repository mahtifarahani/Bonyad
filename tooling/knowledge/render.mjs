// Markdown renderers for the manifests: llms.txt (index), llms-full.txt (everything) and docs/*.md.
const fence = (code, lang = 'tsx') => `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

// ---------------------------------------------------------------- ui

export function uiComponentDoc(component) {
  const lines = [`# ${component.title}`, '']
  if (component.description) lines.push(component.description, '')
  lines.push(
    `- Import: \`import { ${component.exports.filter((name) => /^[A-Z]/.test(name)).join(', ')} } from '${component.importPath}'\``,
    `- Kind: ${component.kind === 'shadcn' ? 'raw shadcn/ui (base-vega), generated: never edit it in the package' : 'Bonyad addition (Persian)'}`,
  )
  if (component.synonyms.length)
    lines.push(`- Also called: ${component.synonyms.join(', ')}`)
  if (component.shadcnDocs)
    lines.push(
      `- shadcn docs: ${component.shadcnDocs} (swap \`@/components/ui/${component.name}\` for \`${component.importPath}\`)`,
    )
  if (component.story) lines.push(`- Storybook story: \`${component.story}\``)
  if (component.stories?.length)
    lines.push(
      `- Storybook stories: ${component.stories.map((id) => `\`${id}\``).join(', ')}`,
    )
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
  if (component.props)
    lines.push('## Props', '', fence(component.props, 'ts'), '')
  for (const example of component.examples ?? [])
    lines.push(
      '## Example',
      '',
      fence(example.replace(/^```\w*\n?|```$/g, '')),
      '',
    )
  if (component.example)
    lines.push(
      "## Example (shadcn's, with Bonyad imports)",
      '',
      '`Example` / `ExampleWrapper` are Storybook layout helpers: drop them in an app.',
      '',
      fence(component.example),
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
  for (const component of manifest.components)
    docs[`${component.name}.md`] = uiComponentDoc(component)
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
          `- [${component.title}](docs/${component.name}.md): ${component.description.split('\n')[0]}`,
      ),
      '',
    ]),
    '## Helpers',
    '',
    '- [Persian helpers](docs/persian.md): digits, money, Jalali dates.',
    '- [Theme](docs/theme.md): the tokens and how to re-brand.',
    '',
  ].join('\n')
  // The shadcn examples stay in docs/*.md; llms-full keeps the API and the Bonyad examples.
  const full = [
    index,
    ...manifest.components.map((component) =>
      uiComponentDoc({ ...component, example: undefined }),
    ),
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

export function ravandRecipeDoc(recipe) {
  return (
    [
      `# Recipe: ${recipe.title}`,
      '',
      recipe.summary,
      '',
      ...recipe.points.map((point) => `- ${point}`),
      '',
      ...recipe.files.flatMap((file) => [
        `## ${file.path}`,
        '',
        fence(file.code, file.path.endsWith('.tsx') ? 'tsx' : 'ts'),
        '',
      ]),
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}

export function renderRavand(manifest) {
  const docs = {}
  for (const module of manifest.modules)
    docs[`${module.name}.md`] = ravandModuleDoc(module)
  for (const recipe of manifest.recipes)
    docs[`recipes/${recipe.slug}.md`] = ravandRecipeDoc(recipe)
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
