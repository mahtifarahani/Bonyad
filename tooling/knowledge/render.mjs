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

/** A type or signature that only points at UI SDK's: the resolved props say more. */
const isOnlyName = (code) =>
  /\w+Primitive\b/.test(code) && !/^ +['\w-]+\??:/m.test(code)

const isPart = (component, entry) =>
  /^[A-Z]/.test(entry.name) &&
  !entry.isType &&
  component.kind === 'addition' &&
  Boolean(component.parts)

// A default that is not the one you'd expect of an optional prop, when it is short.
const defaultText = (value) =>
  value && value.length < 24 && !/^(?:false|undefined|null)$/.test(value)
    ? ` = ${value}`
    : ''

const uiProp = ({ name, optional, type, default: value }) =>
  `${/^[\w$]+$/.test(name) ? name : `'${name}'`}${optional ? '?' : ''}: ${type}${defaultText(value)}`

/** Own props as in the source, then those of each part as TypeScript resolves them. */
function uiPropsBlock(component, source) {
  return [
    ...(source ? [component.props] : []),
    ...(component.parts ?? []).map(({ names, props, rare }) =>
      [
        `${names.join(', ')} { ${props.map(uiProp).join('; ')} }`,
        ...(rare.length ? [`  // rarely: ${rare.join(', ')}`] : []),
      ].join('\n'),
    ),
    ...(component.lists ?? []).map(({ name, props }) =>
      [
        `type ${name} = {`,
        ...props.map(
          (prop) =>
            `  ${uiProp(prop)}${prop.description ? ` // ${prop.description}` : ''}`,
        ),
        '}',
      ].join('\n'),
    ),
  ].join('\n\n')
}

/**
 * A component's page, compact, since an agent reads ten at once: what to import (every export is in
 * those lines), notes, the Ravand field that wraps it, its API (variants, parts, props) and one
 * example. The other shadcn examples are in `<name>.examples.md`; synonyms, stories and shadcn's
 * link stay in the manifest, for search and the docs site.
 */
export function uiComponentDoc(component) {
  const lines = [`# ${component.title}`, '']
  if (component.description) lines.push(component.description, '')
  const { value: valueImport, type: typeImport } = uiImportLines(component)
  if (valueImport) lines.push(`- Import: \`${valueImport}\``)
  if (typeImport) lines.push(`- Type import: \`${typeImport}\``)
  if (component.ravandField)
    lines.push(
      `- In a Ravand form: \`${component.ravandField}\` (\`@bonyad/ravand/form\`; see @bonyad/ravand's \`fields.md\`)${component.ravandDifference ? `. ${component.ravandDifference}` : ''}`,
    )
  if (hasExamplesDoc(component)) {
    const names = component.exampleNames
    lines.push(
      `- More examples: \`${examplesPath(component)}\` (${names.length}: ${names.slice(0, 5).join(', ')}${names.length > 5 ? ', …' : ''})`,
    )
  }
  lines.push('')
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
  if (component.notes?.length)
    lines.push(
      '## Notes',
      '',
      ...component.notes.map((note) => `- ${note}`),
      '',
    )
  const source = component.props && !isOnlyName(component.props)
  if (source || component.parts?.length)
    lines.push('## Props', '', fence(uiPropsBlock(component, source), 'ts'), '')
  if (component.functions)
    lines.push('## Marks and their options', '', component.functions, '')
  const extras = component.additionalExports ?? []
  const propsOf = (entry) =>
    extras.find((other) => other.name === `${entry.name}Props`)
  const shown = extras.filter(
    (entry) =>
      // A `tv` config is under Variants, and a part's props type goes with the part.
      !component.variants.some((config) => config.name === entry.name) &&
      Boolean(entry.description || entry.signature) &&
      !extras.some((other) => propsOf(other) === entry),
  )
  if (shown.length) {
    lines.push('## Other exports', '')
    for (const entry of shown) {
      lines.push(`### ${entry.name}`, '')
      if (entry.description) lines.push(entry.description, '')
      // A component is its props; its signature only repeats them.
      const signature = (propsOf(entry)?.signature ?? entry.signature)
        ?.split(/\n\n(?=(?:export )?(?:type|interface) )/)
        // The types under it, unless the page has them above.
        .filter((block, i) => i === 0 || !lines.some((l) => l.includes(block)))
        .join('\n\n')
      if (signature && !(isPart(component, entry) && isOnlyName(signature)))
        lines.push(fence(signature, 'ts'), '')
      for (const example of entry.examples ?? [])
        lines.push(fence(example.replace(/^```\w*\n?|```$/g, '')), '')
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
    lines.push('## Example', '', fence(component.compactExample), '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

/** Every shadcn example of a component, one section each, without the Storybook wrappers. */
export function uiComponentExamplesDoc(component) {
  const lines = [
    `# ${component.title}: examples`,
    '',
    `shadcn's examples for \`${component.importPath}\`, with Bonyad imports. The text is Persian sample copy, and images are placeholder paths: replace both.`,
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

function localeLibDoc(manifest) {
  const lines = [
    '# Locale helpers (`@bonyad/ui/lib/locale`)',
    '',
    'Formatting and direction helpers for any BCP 47 locale, outside React (charts, servers, tests). Inside React components use `useLocale()` from `@bonyad/ui/locale`.',
    '',
  ]
  for (const fn of manifest.locale ?? []) {
    lines.push(`## ${fn.name}`, '')
    if (fn.description) lines.push(fn.description, '')
    const code = [fn.signature?.replace(/^export /, ''), ...fn.examples]
    lines.push(fence(code.filter(Boolean).join('\n'), 'ts'), '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

function persianDoc(manifest) {
  const lines = [
    '# Persian helpers (`@bonyad/ui/lib/persian`)',
    '',
    'Always `fa-IR` (Persian digits, Jalali calendar, toman), plus Persian-only helpers (`numberToWords`, `parseJalaliDate`). Re-exports `toLatinDigits` and ISO date helpers from `@bonyad/ui/lib/locale`. For any other language or multi-language apps use `useLocale()` from `@bonyad/ui/locale` or `createFormatters` from `@bonyad/ui/lib/locale`.',
    '',
  ]
  for (const fn of manifest.persian) {
    lines.push(`## ${fn.name}`, '')
    if (fn.description) lines.push(fn.description, '')
    const code = [fn.signature?.replace(/^export /, ''), ...fn.examples]
    lines.push(fence(code.filter(Boolean).join('\n'), 'ts'), '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

/** Tokens whose value a builder needs when re-branding; the others are listed by name. */
const MAIN_TOKENS = [
  'background',
  'foreground',
  'card',
  'primary',
  'primary-foreground',
  'secondary',
  'muted-foreground',
  'destructive',
  'destructive-soft',
  'success',
  'success-soft',
  'warning',
  'warning-soft',
  'info',
  'info-soft',
  'border',
  'radius',
]

const tokenTable = ({ light, dark }, tokens) => [
  '| Token | Light | Dark |',
  '| --- | --- | --- |',
  ...tokens.map(
    (token) =>
      `| \`--${token}\` | \`${light[token]}\` | ${dark[token] ? `\`${dark[token]}\`` : 'same'} |`,
  ),
]

function themeDoc({ theme }) {
  const names = Object.keys(theme.light)
  const isColour = (token) => theme.classes.includes(token)
  // `card+` is `card` and `card-foreground`.
  const pairs = names
    .filter((token) => isColour(token) && !token.endsWith('-foreground'))
    .map((token) =>
      names.includes(`${token}-foreground`) ? `${token}+` : token,
    )
  const list = (tokens) => tokens.map((token) => `\`${token}\``).join(', ')
  // Motion, shadows and the like come as families: `duration-*`.
  const families = [
    ...new Set(
      names
        .filter((token) => !isColour(token) && !MAIN_TOKENS.includes(token))
        .map((token) =>
          token.replace(/^(ui-font|ease|duration|shadow|control)-.*/, '$1-*'),
        ),
    ),
  ]
  return [
    '# Theme',
    '',
    "HeroUI-inspired theme: `primary` is Bonyad's electric blue and `secondary` is a soft neutral surface, supporting both RTL and LTR. `success`, `warning`, `info` and `destructive` carry a meaning.",
    '',
    '## Dark mode',
    '',
    'The class `dark` on `<html>` switches every token to its dark value. Nothing sets it by itself, not even the system setting:',
    '',
    fence(
      "document.documentElement.classList.toggle('dark', isDark)\n// To follow the system: isDark = matchMedia('(prefers-color-scheme: dark)').matches",
      'ts',
    ),
    '',
    '## Colour classes',
    '',
    `Use them as \`bg-…\`, \`text-…\`, \`border-…\`: ${list(pairs)}. Those with + have a text colour for them: \`bg-card text-card-foreground\`.`,
    '',
    '## Which colour for what',
    '',
    '| Colour | Use it for | Light | Dark |',
    '| --- | --- | --- | --- |',
    ...theme.colours.map(
      ({ name, use, light, dark }) =>
        `| \`${name}\` | ${use} | \`${light}\` | \`${dark}\` |`,
    ),
    '',
    'The hex is there so you know the colour. In code write the class (`text-success`), never the hex: the class follows dark mode and a re-brand.',
    '',
    '`color` is apart from the shape: `Button`, `Badge` and `Alert` take any of them (not `muted`) with any `variant` (`default` solid, `secondary` soft, `outline`, `ghost`, `link`; `Alert` has one tinted shape):',
    '',
    fence(
      '<Badge variant="secondary" color="success">پرداخت‌شده</Badge>\n<Button color="success">تأیید درخواست</Button>\n<Button variant="outline" color="warning">بررسی دوباره</Button>\n<Alert color="info">…</Alert>',
      'tsx',
    ),
    '',
    '- Without `color` a variant looks like shadcn’s. `variant="destructive"` is shadcn’s name for the soft red one and ignores `color`.',
    '- `color="success"` on a button is for approving, beside a reject one. Any other confirm button stays the default (`primary`).',
    '- An icon or a number: `text-success`.',
    '- Your own element: `tone-success` (or `tone-` + any of them) sets the colour, then `bg-tone text-tone-foreground` is solid and `border border-tone-soft/50 bg-tone-soft/16 text-tone-text` is soft. `-soft` is the brighter shade for tints: always with an opacity (`/14` to `/24`), never as text or a solid fill.',
    '- Never by colour alone: add a word or an icon. Text and controls with no such meaning stay `foreground`, `muted-foreground` or `primary`.',
    '',
    '## Re-brand',
    '',
    'Override the variables after the import, in the same `.css` file, for light and dark:',
    '',
    fence(
      '@import "@bonyad/ui/styles.css";\n\n:root:not(.dark) {\n  --primary: oklch(0.5 0.15 150);\n  --primary-hover: oklch(0.45 0.15 150);\n  --primary-foreground: oklch(1 0 0);\n  --secondary: oklch(0.94 0.03 150);\n  --secondary-foreground: oklch(0.3 0.06 150);\n  --success: oklch(0.48 0.1 170);\n  --success-soft: oklch(0.8 0.13 170);\n}\n.dark {\n  --primary: oklch(0.7 0.17 150);\n  --primary-hover: oklch(0.75 0.16 150);\n  --primary-foreground: oklch(0.145 0 0);\n  --secondary: oklch(0.3 0.03 150);\n  --secondary-foreground: oklch(0.95 0.02 150);\n  --success: oklch(0.76 0.13 170);\n}',
      'css',
    ),
    '',
    'Every colour can change, one by one: `primary`, `secondary`, `success`, `warning`, `info`, `destructive`. Badge, Button and the classes follow. With a status colour change its `-soft` too (the same hue, brighter) in light mode; in dark mode it follows by itself. Keep 4.5:1 between a colour and its `-foreground`, and between a status colour and the page.',
    'Keep `secondary` soft (low chroma, like `oklch(0.94 0.03 150)`): it is the surface of every neutral badge and quiet button, so a vivid colour such as yellow makes them all look like warnings. A strong second brand colour belongs in your own token, not here.',
    '',
    ...tokenTable(theme, MAIN_TOKENS),
    '',
    `Other variables: ${list(families)}. Every name and value: \`theme-tokens.md\` (from the MCP server: \`detail: "full"\`).`,
    '',
  ].join('\n')
}

function themeTokensDoc({ theme }) {
  return [
    '# Theme tokens',
    '',
    'Every variable of `theme.css`. How to use and override them: `theme.md`.',
    '',
    ...tokenTable(theme, Object.keys(theme.light)),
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
  docs['lib-locale.md'] = localeLibDoc(manifest)
  docs['persian.md'] = persianDoc(manifest)
  docs['theme.md'] = themeDoc(manifest)
  docs['theme-tokens.md'] = themeTokensDoc(manifest)

  const rules = manifest.rules.map((rule) => `- ${rule}`).join('\n')
  const byCategory = Map.groupBy(
    manifest.components,
    (component) => component.category,
  )
  const index = [
    `# ${manifest.package}`,
    '',
    `> Bonyad's HeroUI-inspired shadcn/ui kit for any language, RTL or LTR (UI SDK, ui-sdk-vega style, Tabler icons, YekanBakh for Arabic-script languages) plus Bonyad additions. One import path per component.`,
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
    '- [Locale helpers](docs/lib-locale.md): formatting for any BCP 47 locale (`createFormatters`, `localeDirection`, `resolveLocale`, `moneyUnit`, `toLatinDigits`, ISO dates).',
    '- [Persian helpers](docs/persian.md): Persian-only helpers (`fa-IR` digits, money, Jalali dates, `numberToWords`, `parseJalaliDate`).',
    '- [Theme](docs/theme.md): dark mode, the colour tokens and how to re-brand.',
    '- [Theme tokens](docs/theme-tokens.md): every token with its light and dark value.',
    '',
  ].join('\n')
  // The full shadcn examples stay in docs/*.examples.md; llms-full keeps the compact pages.
  const full = [
    index,
    ...manifest.components.map((component) => docs[`${component.name}.md`]),
    docs['lib-locale.md'],
    docs['persian.md'],
    docs['theme.md'],
  ].join('\n---\n\n')
  return { 'llms.txt': index, 'llms-full.txt': full, docs }
}

// ---------------------------------------------------------------- ravand

const anchor = (heading) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'section'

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

export function ravandModuleDoc(module, { fieldNames } = {}) {
  const fieldExports =
    module.name === 'form' && fieldNames?.size
      ? new Set(
          [...fieldNames].flatMap((name) => [`${name}Field`, `${name}Props`]),
        )
      : null
  const shown = fieldExports
    ? module.exports.filter((entry) => !fieldExports.has(entry.name))
    : module.exports
  const indexLinks = shown
    .filter((entry) => !entry.typeOnly)
    .map((entry) => `[\`${entry.name}\`](#${anchor(entry.name)})`)
  const fieldSummary = fieldExports
    ? [
        '## Field components',
        '',
        'Every `field.<Name>` is documented in `fields.md`. Individual exports for custom `createFormHook` setups: ' +
          [...fieldNames].map((name) => `\`${name}Field\``).join(', ') +
          ' (and `<Name>Props`).',
        '',
      ]
    : []
  return (
    [
      `# ${module.importPath}`,
      '',
      module.summary,
      '',
      ...(indexLinks.length ? [`Index: ${indexLinks.join(' · ')}`, ''] : []),
      ...shown.map(ravandExportDoc),
      ...fieldSummary,
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}

const fenceLang = (path) =>
  path.endsWith('.tsx') ? 'tsx' : path.endsWith('.css') ? 'css' : 'ts'

export function ravandRecipeDoc(recipe) {
  const fileIndex = recipe.files.map(
    (file) =>
      `[\`${file.path.replace(/^src\/(?:modules\/)?/, '')}\`](#${anchor(file.path)})`,
  )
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
      ...(fileIndex.length ? [`Files: ${fileIndex.join(' · ')}`, ''] : []),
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
    'Inside `<form.AppField name="…">{(field) => …}</form.AppField>` (`useAppForm`, `@bonyad/ravand/form`). Most-used fields first. Every field takes `label`, `description`, `required` (`FieldOptions`) plus its `@bonyad/ui` props.',
    '',
    '| Field | `@bonyad/ui` input | Value | Extra props |',
    '| --- | --- | --- | --- |',
    ...fields.map(
      (field) =>
        `| \`field.${field.name}\` | ${field.uiImport ? `\`${field.uiImport}\`` : '—'} | \`${field.valueType.replaceAll('|', '\\|')}\`${field.valueFormat ? `: \`${field.valueFormat}\`` : ''} | ${field.extraProps?.length ? field.extraProps.map((prop) => `\`${prop}\``).join(', ') : '—'} |`,
    ),
    '',
  ]
  for (const field of fields) {
    lines.push(`## field.${field.name}`, '')
    if (field.description) lines.push(field.description, '')
    if (field.difference) lines.push(field.difference, '')
    for (const example of field.examples)
      lines.push(fence(example.replace(/^```\w*\n?|```$/g, '')), '')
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

/** Layout ideas for data-heavy pages, from `docs/page-ideas.md`. */
export function ravandPageIdeasDoc(ideas) {
  return `${[
    '# Page ideas',
    'Ideas from real admin panels, not templates: what the user asked for and what the data needs come first.',
    ...ideas.map((idea) => `## ${idea.title}\n\n${idea.body}`),
  ].join('\n\n')}\n`
}

export function renderRavand(manifest) {
  const docs = {}
  const fieldNames = new Set((manifest.fields ?? []).map((f) => f.name))
  for (const module of manifest.modules)
    docs[`${module.name}.md`] = ravandModuleDoc(module, { fieldNames })
  for (const recipe of manifest.recipes)
    docs[`recipes/${recipe.slug}.md`] = ravandRecipeDoc(recipe)
  if (manifest.fields?.length)
    docs['fields.md'] = ravandFieldsDoc(manifest.fields)
  if (manifest.staticData)
    docs['staticData.md'] = ravandStaticDataDoc(manifest.staticData)
  if (manifest.pageIdeas?.length)
    docs['page-ideas.md'] = ravandPageIdeasDoc(manifest.pageIdeas)
  const moduleExportsList = (module) => {
    const names = module.exports
      .filter(
        (entry) =>
          !entry.typeOnly &&
          !(
            module.name === 'form' &&
            fieldNames.has(entry.name.replace(/Field$/, ''))
          ),
      )
      .map((entry) => `\`${entry.name}\``)
    return names.length ? ` — ${names.join(', ')}` : ''
  }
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
        `- [${module.importPath}](docs/${module.name}.md)${moduleExportsList(module)}`,
    ),
    '',
    '## Reference',
    '',
    ...(docs['fields.md']
      ? [
          '- [Form fields](docs/fields.md): every `field.<Name>` (most-used first), `@bonyad/ui` input, value type and props.',
        ]
      : []),
    ...(docs['staticData.md']
      ? [
          '- [Route staticData](docs/staticData.md): `title`, `icon`, `permission`, `menu`, `tab`, `hotkey`.',
        ]
      : []),
    ...(docs['page-ideas.md']
      ? [
          '- [Page ideas](docs/page-ideas.md): layouts for dashboards, reports, lists, details, queues and boards.',
        ]
      : []),
    '',
    '## Recipes (real files from the demo panel)',
    '',
    ...manifest.recipes.map(
      (recipe) =>
        `- [${recipe.title}](docs/recipes/${recipe.slug}.md): ${recipe.summary} (${recipe.files.map((f) => f.path.replace(/^src\/(?:modules\/)?/, '')).join(', ')})`,
    ),
    '',
  ].join('\n')
  const full = [index, ...Object.values(docs)].join('\n---\n\n')
  return { 'llms.txt': index, 'llms-full.txt': full, docs }
}
